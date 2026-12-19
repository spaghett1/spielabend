import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { PLAYER_COLORS } from '../lib/colors';

// Glücksrad: Namen eintragen, drehen, einer wird ausgelost.
// Die Namen werden auf dem Handy gespeichert, damit man sie nicht jedes Mal neu eintippen muss.

const STORAGE_KEY = 'gluecksrad-names-v1';
const SPIN_MS = 4500;

export default function Gluecksrad() {
  const { width } = useWindowDimensions();
  // Beim Web-Vorrendern ist die Breite noch 0 – dann eine Standardgröße nehmen.
  const size = width > 0 ? Math.min(width - 40, 360) : 320;

  const [names, setNames] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const rotation = useRef(new Animated.Value(0)).current;
  const currentDeg = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setNames(JSON.parse(raw)))
      .catch(() => {});
  }, []);

  const saveNames = (next: string[]) => {
    setNames(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const addName = () => {
    const name = input.trim();
    if (!name) return;
    saveNames([...names, name]);
    setInput('');
    setWinner(null);
  };

  const removeName = (index: number) => {
    saveNames(names.filter((_, i) => i !== index));
    setWinner(null);
  };

  const spin = () => {
    if (names.length < 2 || spinning) return;
    setWinner(null);
    setSpinning(true);

    const seg = 360 / names.length;
    const winnerIndex = Math.floor(Math.random() * names.length);
    // Zufällige Stelle im Gewinnerfeld, nicht genau auf der Kante.
    const target = (winnerIndex + 0.5 + (Math.random() - 0.5) * 0.7) * seg;
    // Das Rad dreht im Uhrzeigersinn. Oben (beim Zeiger) steht danach der Winkel -Drehung.
    const base = currentDeg.current;
    const offset = (((360 - target - base) % 360) + 360) % 360;
    const end = base + 360 * 5 + offset;

    // Leichtes Ticken, wenn ein Feld am Zeiger vorbeikommt.
    let lastTick = Math.floor(base / seg);
    const id = rotation.addListener(({ value }) => {
      const tick = Math.floor(value / seg);
      if (tick !== lastTick) {
        lastTick = tick;
        Haptics.selectionAsync();
      }
    });

    Animated.timing(rotation, {
      toValue: end,
      duration: SPIN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      rotation.removeListener(id);
      currentDeg.current = end;
      setSpinning(false);
      setWinner(names[winnerIndex]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    });
  };

  const removeWinner = () => {
    if (!winner) return;
    const index = names.indexOf(winner);
    if (index >= 0) removeName(index);
  };

  const rotate = rotation.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
          <Text style={styles.backText}>‹ Zurück</Text>
        </Pressable>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={{ width: size, height: size + 16 }}>
            <View style={styles.pointer} />
            <Pressable onPress={spin} style={{ marginTop: 16 }}>
              <Animated.View style={{ transform: [{ rotate }] }}>
                <Wheel names={names} size={size} />
              </Animated.View>
            </Pressable>
          </View>

          {winner ? (
            <View style={styles.result}>
              <Text style={styles.resultLabel}>Gewonnen hat</Text>
              <Text style={styles.resultName}>{winner}</Text>
              <View style={styles.buttons}>
                <Button label="Gewinner entfernen" onPress={removeWinner} />
                <Button label="Nochmal drehen" primary onPress={spin} />
              </View>
            </View>
          ) : (
            <Button
              label={spinning ? 'Dreht …' : names.length < 2 ? 'Mindestens 2 Namen eintragen' : 'Drehen'}
              primary
              onPress={spin}
              disabled={spinning || names.length < 2}
            />
          )}

          <View style={styles.inputRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              onSubmitEditing={addName}
              placeholder="Name eingeben"
              placeholderTextColor="#777"
              returnKeyType="done"
              submitBehavior="submit"
              style={styles.input}
              editable={!spinning}
            />
            <Pressable onPress={addName} style={styles.addButton} disabled={spinning}>
              <Text style={styles.addText}>+</Text>
            </Pressable>
          </View>

          {names.map((name, i) => (
            <View key={`${name}-${i}`} style={styles.nameRow}>
              <View style={[styles.dot, { backgroundColor: PLAYER_COLORS[i % PLAYER_COLORS.length] }]} />
              <Text style={styles.nameText} numberOfLines={1}>
                {name}
              </Text>
              <Pressable onPress={() => removeName(i)} hitSlop={10} disabled={spinning}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
          ))}
          {names.length > 0 && !spinning && (
            <Pressable onPress={() => saveNames([])} style={styles.clear}>
              <Text style={styles.clearText}>Alle Namen löschen</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Wheel({ names, size }: { names: string[]; size: number }) {
  const r = size / 2;
  const R = r - 4;

  if (names.length === 0) {
    return (
      <Svg width={size} height={size}>
        <Circle cx={r} cy={r} r={R} fill="#1E1E1E" stroke="#333" strokeWidth={4} />
        <SvgText x={r} y={r + 6} fill="#777" fontSize={18} textAnchor="middle">
          Trag unten Namen ein
        </SvgText>
      </Svg>
    );
  }

  const seg = 360 / names.length;
  // 0° = oben, im Uhrzeigersinn
  const point = (deg: number, radius: number) => {
    const rad = (deg * Math.PI) / 180;
    return [r + radius * Math.sin(rad), r - radius * Math.cos(rad)];
  };
  const fontSize = names.length > 12 ? 12 : names.length > 8 ? 15 : 18;
  const maxChars = names.length > 12 ? 10 : 14;

  return (
    <Svg width={size} height={size}>
      {names.map((name, i) => {
        const a0 = i * seg;
        const a1 = (i + 1) * seg;
        const mid = a0 + seg / 2;
        const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
        const label = name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name;
        const [x0, y0] = point(a0, R);
        const [x1, y1] = point(a1, R);
        const large = seg > 180 ? 1 : 0;
        return (
          <G key={i}>
            {names.length === 1 ? (
              <Circle cx={r} cy={r} r={R} fill={color} />
            ) : (
              <Path
                d={`M ${r} ${r} L ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1} Z`}
                fill={color}
                stroke="#111"
                strokeWidth={2}
              />
            )}
            <SvgText
              x={r + R * 0.6}
              y={r + fontSize / 3}
              fill="#111"
              fontSize={fontSize}
              fontWeight="bold"
              fontFamily={Platform.OS === 'web' ? '-apple-system, system-ui, sans-serif' : undefined}
              textAnchor="middle"
              transform={`rotate(${mid - 90} ${r} ${r})`}
            >
              {label}
            </SvgText>
          </G>
        );
      })}
      <Circle cx={r} cy={r} r={18} fill="#fff" stroke="#111" strokeWidth={3} />
    </Svg>
  );
}

function Button({
  label,
  onPress,
  primary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        primary && styles.buttonPrimary,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 },
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  back: { alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 8 },
  backText: { color: '#fff', fontSize: 18 },
  content: { alignItems: 'center', padding: 20, gap: 16, paddingBottom: 60 },
  pointer: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    zIndex: 2,
    width: 0,
    height: 0,
    borderLeftWidth: 16,
    borderRightWidth: 16,
    borderTopWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#fff',
  },
  result: { alignItems: 'center', gap: 6, alignSelf: 'stretch' },
  resultLabel: { color: '#aaa', fontSize: 16 },
  resultName: { color: '#fff', fontSize: 34, fontWeight: '800', textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 8, alignSelf: 'stretch' },
  button: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 140,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: '#fff' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700', textAlign: 'center' },
  buttonTextPrimary: { color: '#111' },
  inputRow: { flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 8 },
  input: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    color: '#fff',
    fontSize: 17,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  addButton: {
    width: 50,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: '#111', fontSize: 28, fontWeight: '700', marginTop: -2 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'stretch',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  nameText: { flex: 1, color: '#fff', fontSize: 17 },
  remove: { color: '#888', fontSize: 18 },
  clear: { paddingVertical: 8 },
  clearText: { color: '#FF5A5F', fontSize: 15 },
});
