import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Screen, Title } from '../components/ui';

// Münzwurf: Die Münze fliegt hoch, überschlägt sich mehrmals und landet auf Kopf oder Zahl.

type Side = 'kopf' | 'zahl';
const COIN = 210;
const FLIP_MS = 1600;

export default function Muenzwurf() {
  const rotation = useRef(new Animated.Value(0)).current; // Grad um die X-Achse
  const lift = useRef(new Animated.Value(0)).current; // 0 = liegt, 1 = ganz oben
  const currentDeg = useRef(0);
  const [face, setFace] = useState<Side>('kopf');
  const [result, setResult] = useState<Side | null>(null);
  const [flipping, setFlipping] = useState(false);
  const [stats, setStats] = useState({ kopf: 0, zahl: 0 });

  const flipCoin = () => {
    if (flipping) return;
    const outcome: Side = Math.random() < 0.5 ? 'kopf' : 'zahl';
    const showingKopf = Math.round(currentDeg.current / 180) % 2 === 0;
    const needsHalf = (outcome === 'kopf') !== showingKopf;
    const end = currentDeg.current + 360 * 5 + (needsHalf ? 180 : 0);

    setFlipping(true);
    setResult(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Welche Seite gerade zu sehen ist, hängt vom Drehwinkel ab.
    const id = rotation.addListener(({ value }) => {
      const norm = (((value + 90) % 360) + 360) % 360;
      const visible: Side = norm < 180 ? 'kopf' : 'zahl';
      setFace((prev) => (prev === visible ? prev : visible));
    });

    Animated.parallel([
      Animated.timing(rotation, {
        toValue: end,
        duration: FLIP_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(lift, {
          toValue: 1,
          duration: FLIP_MS * 0.45,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(lift, {
          toValue: 0,
          duration: FLIP_MS * 0.45,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        // kleiner Aufprall
        Animated.timing(lift, { toValue: 0.06, duration: 80, useNativeDriver: true }),
        Animated.timing(lift, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]),
    ]).start(() => {
      rotation.removeListener(id);
      currentDeg.current = end;
      setFace(outcome);
      setResult(outcome);
      setFlipping(false);
      setStats((s) => ({ ...s, [outcome]: s[outcome] + 1 }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    });
  };

  const rotateX = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -220] });
  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const shadowScale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] });

  return (
    <Screen scroll={false}>
      <Title>Münzwurf</Title>
      <View style={styles.stage}>
        <Animated.View style={[styles.shadow, { transform: [{ scaleX: shadowScale }] }]} />
        <Pressable onPress={flipCoin}>
          <Animated.View
            style={[
              styles.coin,
              { transform: [{ perspective: 800 }, { translateY }, { scale }, { rotateX }] },
            ]}
          >
            {/* Die Rückseite steht durch die Drehung auf dem Kopf – deshalb hier zurückspiegeln. */}
            <View style={[styles.face, face === 'zahl' && { transform: [{ scaleY: -1 }] }]}>
              <View style={styles.ring}>
                {face === 'kopf' ? (
                  <>
                    <Text style={styles.faceIcon}>👑</Text>
                    <Text style={styles.faceText}>KOPF</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.faceNumber}>1</Text>
                    <Text style={styles.faceText}>ZAHL</Text>
                  </>
                )}
              </View>
            </View>
          </Animated.View>
        </Pressable>
      </View>

      <Text style={styles.result}>
        {flipping ? '…' : result ? (result === 'kopf' ? 'Kopf!' : 'Zahl!') : 'Tippe zum Werfen'}
      </Text>
      <Button label={flipping ? 'Fliegt …' : 'Münze werfen'} primary onPress={flipCoin} disabled={flipping} />
      <View style={styles.stats}>
        <Text style={styles.stat}>Kopf: {stats.kopf}</Text>
        <Text style={styles.stat}>Zahl: {stats.zahl}</Text>
        {stats.kopf + stats.zahl > 0 && (
          <Pressable onPress={() => setStats({ kopf: 0, zahl: 0 })} hitSlop={8}>
            <Text style={styles.reset}>Zurücksetzen</Text>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 30, minHeight: 360 },
  shadow: {
    position: 'absolute',
    bottom: 18,
    width: COIN * 0.8,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  coin: { width: COIN, height: COIN },
  face: {
    flex: 1,
    borderRadius: COIN / 2,
    backgroundColor: '#E8B931',
    borderWidth: 8,
    borderColor: '#B8860B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: COIN - 50,
    height: COIN - 50,
    borderRadius: (COIN - 50) / 2,
    borderWidth: 3,
    borderColor: '#C99A1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceIcon: { fontSize: 64 },
  faceNumber: { fontSize: 80, fontWeight: '900', color: '#7A5A00' },
  faceText: { fontSize: 20, fontWeight: '900', color: '#7A5A00', letterSpacing: 4 },
  result: { color: '#fff', fontSize: 34, fontWeight: '800', textAlign: 'center' },
  stats: { flexDirection: 'row', justifyContent: 'center', gap: 20, alignItems: 'center' },
  stat: { color: '#aaa', fontSize: 16 },
  reset: { color: '#FF5A5F', fontSize: 15 },
});
