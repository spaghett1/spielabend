import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Chip, Screen, Stepper, Title, ui } from '../components/ui';

// Würfel: Anzahl der Würfel und Seitenzahl frei wählbar (W4, W6, W8, … oder eigene Zahl).

const PRESETS = [4, 6, 8, 10, 12, 20, 100];
const MAX_DICE = 12;
const MAX_SIDES = 1000;
const ROLL_MS = 700;

export default function Wuerfel() {
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [custom, setCustom] = useState(false);
  const [customText, setCustomText] = useState('');
  const [values, setValues] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const randomValues = () => Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));

  const roll = () => {
    if (rolling || sides < 2) return;
    setRolling(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    shake.setValue(0);
    Animated.timing(shake, {
      toValue: 1,
      duration: ROLL_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
    // Während des Rollens wechseln die Zahlen schnell.
    timer.current = setInterval(() => setValues(randomValues()), 60);
    setTimeout(() => {
      if (timer.current) clearInterval(timer.current);
      setValues(randomValues());
      setRolling(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, ROLL_MS);
  };

  const chooseSides = (n: number) => {
    setCustom(false);
    setSides(n);
    setValues([]);
  };

  const onCustomChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, '');
    setCustomText(digits);
    const n = parseInt(digits, 10);
    if (n >= 2 && n <= MAX_SIDES) {
      setSides(n);
      setValues([]);
    }
  };

  const rotate = shake.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: ['0deg', '-25deg', '20deg', '-12deg', '6deg', '0deg'],
  });
  const translateY = shake.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -30, 0, -10, 0],
  });

  const customValid = !custom || (sides >= 2 && sides <= MAX_SIDES && parseInt(customText, 10) === sides);
  const sum = values.reduce((a, b) => a + b, 0);

  return (
    <Screen>
      <Title>Würfel</Title>

      <View style={[ui.card, styles.settings]}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Anzahl Würfel</Text>
          <Stepper
            value={count}
            min={1}
            max={MAX_DICE}
            onChange={(v) => {
              setCount(v);
              setValues([]);
            }}
          />
        </View>
        <Text style={styles.settingLabel}>Seiten pro Würfel</Text>
        <View style={styles.chips}>
          {PRESETS.map((n) => (
            <Chip key={n} label={`W${n}`} active={!custom && sides === n} onPress={() => chooseSides(n)} />
          ))}
          <Chip
            label="Frei"
            active={custom}
            onPress={() => {
              setCustom(true);
              onCustomChange(customText);
            }}
          />
        </View>
        {custom && (
          <View style={ui.row}>
            <TextInput
              value={customText}
              onChangeText={onCustomChange}
              placeholder={`Seiten (2–${MAX_SIDES})`}
              placeholderTextColor="#777"
              keyboardType="number-pad"
              style={[ui.input, { flex: 1, backgroundColor: '#2A2A2A' }]}
            />
            {!customValid && <Text style={styles.error}>2 bis {MAX_SIDES}</Text>}
          </View>
        )}
      </View>

      <Animated.View style={[styles.dice, { transform: [{ translateY }, { rotate }] }]}>
        {(values.length ? values : Array.from({ length: count }, () => 0)).map((v, i) => (
          <Die key={i} value={v} sides={sides} />
        ))}
      </Animated.View>

      <Text style={styles.sum}>{values.length && !rolling ? `Summe: ${sum}` : rolling ? '…' : ' '}</Text>

      <Button
        label={rolling ? 'Rollt …' : `${count}× W${sides} würfeln`}
        primary
        onPress={roll}
        disabled={rolling || !customValid}
      />
    </Screen>
  );
}

// Augen-Positionen für den klassischen W6 (3×3-Raster, Index 0–8).
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Die({ value, sides }: { value: number; sides: number }) {
  const empty = value === 0;
  if (sides === 6 && !empty) {
    return (
      <View style={[styles.die, styles.d6]}>
        {Array.from({ length: 9 }, (_, i) => (
          <View key={i} style={styles.pipCell}>
            {PIPS[value].includes(i) && <View style={styles.pip} />}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.die}>
      <Text style={[styles.dieValue, String(value).length > 2 && { fontSize: 24 }]}>
        {empty ? '?' : value}
      </Text>
      <Text style={styles.dieType}>W{sides}</Text>
    </View>
  );
}

const DIE = 76;

const styles = StyleSheet.create({
  settings: { gap: 12 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { color: '#ddd', fontSize: 16, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: '#FF5A5F', fontSize: 14 },
  dice: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    minHeight: DIE * 2 + 12,
    alignContent: 'center',
    paddingVertical: 10,
  },
  die: {
    width: DIE,
    height: DIE,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  d6: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  pipCell: { width: '33.33%', height: '33.33%', alignItems: 'center', justifyContent: 'center' },
  pip: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#111' },
  dieValue: { color: '#111', fontSize: 32, fontWeight: '900' },
  dieType: { color: '#888', fontSize: 11, fontWeight: '700', marginTop: -2 },
  sum: { color: '#fff', fontSize: 30, fontWeight: '800', textAlign: 'center' },
});
