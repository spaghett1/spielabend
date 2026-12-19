import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { PLAYER_COLORS } from '../lib/colors';
import { noBrowserGestures } from '../lib/webTouch';

// Nacheinander-Modus: Jeder tippt der Reihe nach einmal aufs Display und bekommt einen Punkt.
// Danach wandert eine Markierung über die Punkte und bleibt zufällig bei einem stehen.
// Keine Begrenzung durch die Anzahl gleichzeitiger Finger.

const SIZE = 76;

type Player = { id: number; x: number; y: number; color: string };
type Phase = 'collect' | 'spinning' | 'chosen';

export function FingerwahlNacheinander({ header }: { header: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [phase, setPhase] = useState<Phase>('collect');
  const [highlight, setHighlight] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const bg = useRef(new Animated.Value(0)).current;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const addPlayer = (e: GestureResponderEvent) => {
    if (phase !== 'collect') return;
    const { pageX, pageY } = e.nativeEvent;
    setPlayers((prev) => [
      ...prev,
      { id: prev.length, x: pageX, y: pageY, color: PLAYER_COLORS[prev.length % PLAYER_COLORS.length] },
    ]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const choose = () => {
    if (players.length < 2) return;
    setPhase('spinning');
    // Markierung läuft mehrere Runden und wird dabei immer langsamer.
    const winner = Math.floor(Math.random() * players.length);
    const steps = players.length * 3 + winner + 1;
    let time = 0;
    for (let i = 0; i < steps; i++) {
      const progress = i / steps;
      time += 50 + 350 * progress * progress;
      const index = i % players.length;
      const isLast = i === steps - 1;
      timers.current.push(
        setTimeout(() => {
          setHighlight(index);
          if (isLast) {
            setPhase('chosen');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Animated.timing(bg, {
              toValue: 1,
              duration: 600,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: false,
            }).start();
          } else {
            Haptics.selectionAsync();
          }
        }, time),
      );
    }
  };

  const reset = (keepPlayers: boolean) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    bg.setValue(0);
    setHighlight(null);
    setPhase('collect');
    if (!keepPlayers) setPlayers([]);
  };

  const winnerColor = phase === 'chosen' && highlight !== null ? players[highlight].color : '#111111';
  const background = bg.interpolate({ inputRange: [0, 1], outputRange: ['#111111', winnerColor] });

  let hint = 'Tippt nacheinander einmal auf den Bildschirm';
  if (phase === 'collect' && players.length === 1) hint = 'Noch mindestens eine Person …';
  if (phase === 'collect' && players.length >= 2) hint = `${players.length} dabei – weitere tippen oder auswählen`;
  if (phase === 'spinning') hint = 'Wird ausgewählt …';
  if (phase === 'chosen' && highlight !== null) hint = `Nummer ${highlight + 1} ist dran!`;

  return (
    <Animated.View style={[styles.container, noBrowserGestures, { backgroundColor: background }]}>
      <Pressable style={[StyleSheet.absoluteFill, noBrowserGestures]} onPress={addPlayer}>
        {players.map((p, i) => {
          const active = highlight === i;
          const dimmed = phase === 'chosen' && !active;
          return (
            <View
              key={p.id}
              pointerEvents="none"
              style={[
                styles.circle,
                {
                  left: p.x - SIZE / 2,
                  top: p.y - SIZE / 2,
                  borderColor: active ? '#fff' : p.color,
                  backgroundColor: active ? p.color : p.color + '44',
                  opacity: dimmed ? 0.25 : 1,
                  transform: [{ scale: active ? (phase === 'chosen' ? 1.5 : 1.2) : 1 }],
                },
              ]}
            >
              <Text style={styles.number}>{i + 1}</Text>
            </View>
          );
        })}
      </Pressable>

      <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
        <View pointerEvents="box-none">
          {phase === 'collect' && players.length === 0 && header}
          <Text pointerEvents="none" style={styles.hint}>
            {hint}
          </Text>
        </View>

        <View pointerEvents="box-none" style={styles.buttons}>
          {phase === 'collect' && players.length > 0 && (
            <>
              <Button label="Zurücksetzen" onPress={() => reset(false)} />
              <Button label="Auswählen" primary onPress={choose} disabled={players.length < 2} />
            </>
          )}
          {phase === 'chosen' && (
            <>
              <Button label="Neue Runde" onPress={() => reset(false)} />
              <Button label="Nochmal" primary onPress={() => reset(true)} />
            </>
          )}
        </View>
      </SafeAreaView>
    </Animated.View>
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
  container: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  hint: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 32,
    opacity: 0.85,
  },
  circle: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { color: '#fff', fontSize: 24, fontWeight: '800' },
  buttons: { flexDirection: 'row', gap: 12, padding: 20 },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: '#fff' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  buttonTextPrimary: { color: '#111' },
});
