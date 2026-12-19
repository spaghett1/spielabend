import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Screen, Title, ui } from '../components/ui';

// Zufallszahl: Bereich von–bis einstellen, eine ganze Zahl wird ausgelost.

const SPIN_MS = 900;

function parseNumber(text: string): number | null {
  if (!/^-?\d+$/.test(text.trim())) return null;
  const n = parseInt(text, 10);
  return Number.isSafeInteger(n) ? n : null;
}

export default function Zufallszahl() {
  const [fromText, setFromText] = useState('1');
  const [toText, setToText] = useState('100');
  const [value, setValue] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const pop = useRef(new Animated.Value(1)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const from = parseNumber(fromText);
  const to = parseNumber(toText);
  const valid = from !== null && to !== null;
  // Vertauschte Grenzen sind erlaubt: Bereich wird automatisch sortiert.
  const min = valid ? Math.min(from, to) : 0;
  const max = valid ? Math.max(from, to) : 0;
  const random = () => min + Math.floor(Math.random() * (max - min + 1));

  const draw = () => {
    if (!valid || spinning) return;
    setSpinning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Zahlen laufen durch und werden dabei langsamer.
    let t = 0;
    for (let i = 0; i < 14; i++) {
      t += 25 + i * 8;
      timers.current.push(setTimeout(() => setValue(random()), t));
    }
    timers.current.push(
      setTimeout(() => {
        const result = random();
        setValue(result);
        setHistory((h) => [result, ...h].slice(0, 8));
        setSpinning(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        pop.setValue(0.6);
        Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
      }, Math.max(t + 60, SPIN_MS)),
    );
  };

  return (
    <Screen>
      <Title>Zufallszahl</Title>

      <View style={ui.row}>
        <View style={styles.field}>
          <Text style={ui.label}>Von</Text>
          <TextInput
            value={fromText}
            onChangeText={setFromText}
            keyboardType="numbers-and-punctuation"
            style={[ui.input, styles.input]}
            editable={!spinning}
          />
        </View>
        <View style={styles.field}>
          <Text style={ui.label}>Bis</Text>
          <TextInput
            value={toText}
            onChangeText={setToText}
            keyboardType="numbers-and-punctuation"
            style={[ui.input, styles.input]}
            editable={!spinning}
          />
        </View>
      </View>
      {!valid && <Text style={styles.error}>Bitte zwei ganze Zahlen eingeben.</Text>}

      <View style={styles.display}>
        <Animated.Text
          style={[
            styles.number,
            String(value ?? '').length > 6 && { fontSize: 56 },
            spinning && { opacity: 0.6 },
            { transform: [{ scale: pop }] },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value ?? '?'}
        </Animated.Text>
        {valid && (
          <Text style={styles.range}>
            zwischen {min} und {max}
          </Text>
        )}
      </View>

      <Button label={spinning ? 'Lost aus …' : 'Zahl ziehen'} primary onPress={draw} disabled={!valid || spinning} />

      {history.length > 1 && (
        <Text style={styles.history}>Zuletzt: {history.slice(1).join(', ')}</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, gap: 6 },
  input: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  error: { color: '#FF5A5F', fontSize: 14 },
  display: { alignItems: 'center', justifyContent: 'center', minHeight: 220, gap: 6 },
  number: { color: '#fff', fontSize: 96, fontWeight: '900', textAlign: 'center' },
  range: { color: '#888', fontSize: 15 },
  history: { color: '#888', fontSize: 15, textAlign: 'center' },
});
