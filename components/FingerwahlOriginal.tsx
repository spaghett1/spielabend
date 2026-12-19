import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { PLAYER_COLORS } from '../lib/colors';
import { noBrowserGestures } from '../lib/webTouch';

// Fingerwahl: Alle legen einen Finger auf den Bildschirm.
// Bleiben die Finger 3 Sekunden ruhig liegen, wird zufällig einer ausgewählt.

const COLORS = PLAYER_COLORS;
const WAIT_MS = 3000;
const SIZE = 110;

type Finger = { id: string; x: number; y: number; color: string };
// waiting: zu wenige Finger · counting: Countdown läuft
// chosen: Gewinner steht fest, Finger liegen noch · done: alle Finger weg, Gewinner wird noch angezeigt
type Phase = 'waiting' | 'counting' | 'chosen' | 'done';

// header: wird oben angezeigt, solange kein Finger liegt (Zurück-Knopf, Modus-Wahl).
export function FingerwahlOriginal({ header }: { header: ReactNode }) {
  const [fingers, setFingers] = useState<Record<string, Finger>>({});
  const [phase, setPhase] = useState<Phase>('waiting');
  const [winner, setWinner] = useState<Finger | null>(null);
  const fingersRef = useRef(fingers);
  fingersRef.current = fingers;
  const bg = useRef(new Animated.Value(0)).current;

  const list = Object.values(fingers);
  const count = list.length;
  const idsKey = list
    .map((f) => f.id)
    .sort()
    .join(',');

  const handleTouches = (e: GestureResponderEvent) => {
    const touches = e.nativeEvent.touches;
    setFingers((prev) => {
      const next: Record<string, Finger> = {};
      const used = new Set<string>();
      for (const t of touches) {
        const old = prev[String(t.identifier)];
        if (old) used.add(old.color);
      }
      for (const t of touches) {
        const id = String(t.identifier);
        const color =
          prev[id]?.color ?? COLORS.find((c) => !used.has(c)) ?? COLORS[used.size % COLORS.length];
        used.add(color);
        next[id] = { id, x: t.pageX, y: t.pageY, color };
      }
      return next;
    });
  };

  // Phasen-Logik: reagiert nur darauf, welche Finger liegen, nicht auf Bewegungen.
  useEffect(() => {
    if (phase === 'chosen') {
      if (count === 0) setPhase('done');
      return;
    }
    if (phase === 'done') {
      if (count > 0) {
        setWinner(null);
        bg.setValue(0);
        setPhase(count >= 2 ? 'counting' : 'waiting');
      }
      return;
    }
    if (count < 2) {
      setPhase('waiting');
      return;
    }
    setPhase('counting');
    const timer = setTimeout(() => {
      const current = Object.values(fingersRef.current);
      if (current.length < 2) return;
      const picked = current[Math.floor(Math.random() * current.length)];
      setWinner(picked);
      setPhase('chosen');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Animated.timing(bg, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }, WAIT_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, phase]);

  // Kleines Vibrieren, wenn ein neuer Finger dazukommt.
  const prevCount = useRef(0);
  useEffect(() => {
    if (count > prevCount.current && (phase === 'waiting' || phase === 'counting')) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    prevCount.current = count;
  }, [count, phase]);

  const showWinner = (phase === 'chosen' || phase === 'done') && winner;
  // Während der Gewinner feststeht, folgt sein Kreis weiter dem Finger.
  const winnerPos = showWinner ? (fingers[winner.id] ?? winner) : null;

  const background = bg.interpolate({
    inputRange: [0, 1],
    outputRange: ['#111111', winner?.color ?? '#111111'],
  });

  let hint = 'Legt alle einen Finger auf den Bildschirm';
  if (phase === 'waiting' && count === 1) hint = 'Noch mindestens ein Finger …';
  if (phase === 'counting') hint = 'Stillhalten …';
  if (phase === 'chosen') hint = 'Ausgewählt!';
  if (phase === 'done') hint = 'Für eine neue Runde wieder Finger auflegen';

  return (
    <Animated.View style={[styles.container, noBrowserGestures, { backgroundColor: background }]}>
      <View
        style={[StyleSheet.absoluteFill, noBrowserGestures]}
        onStartShouldSetResponder={() => true}
        onTouchStart={handleTouches}
        onTouchMove={handleTouches}
        onTouchEnd={handleTouches}
        onTouchCancel={handleTouches}
      >
        {!showWinner &&
          list.map((f) => (
            <FingerCircle key={f.id} x={f.x} y={f.y} color={f.color} counting={phase === 'counting'} />
          ))}
        {winnerPos && <WinnerCircle x={winnerPos.x} y={winnerPos.y} />}
      </View>

      <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
        {count === 0 && header}
        <Text pointerEvents="none" style={styles.hint}>
          {hint}
        </Text>
      </SafeAreaView>
    </Animated.View>
  );
}

function FingerCircle({
  x,
  y,
  color,
  counting,
}: {
  x: number;
  y: number;
  color: string;
  counting: boolean;
}) {
  const appear = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(appear, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [appear]);

  useEffect(() => {
    pulse.setValue(1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: counting ? 1.25 : 1.1,
          duration: counting ? 300 : 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: counting ? 300 : 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [counting, pulse]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.circle,
        {
          left: x - SIZE / 2,
          top: y - SIZE / 2,
          borderColor: color,
          backgroundColor: color + '55',
          transform: [{ scale: Animated.multiply(appear, pulse) }],
        },
      ]}
    />
  );
}

function WinnerCircle({ x, y }: { x: number; y: number }) {
  const grow = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.spring(grow, { toValue: 1.4, friction: 4, useNativeDriver: true }).start();
  }, [grow]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.circle,
        styles.winner,
        { left: x - SIZE / 2, top: y - SIZE / 2, transform: [{ scale: grow }] },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'stretch' },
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
    borderWidth: 6,
  },
  winner: { borderColor: '#fff', borderWidth: 10, backgroundColor: 'rgba(255,255,255,0.25)' },
});
