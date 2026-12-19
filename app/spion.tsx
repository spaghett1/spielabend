import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Button, Screen, Title, ui } from '../components/ui';
import { SettingsGear } from '../components/GameSettings';
import { PLAYER_COLORS } from '../lib/colors';
import { useSettings } from '../lib/settings';
import { SPION_WORDS, SpionWord } from '../lib/spionWords';

// Spion: Alle außer einer Person sehen dasselbe Wort. Der Spion muss so tun, als wüsste er es.
// Das Handy wird herumgereicht, jeder deckt seine Karte einzeln auf.

const STORAGE_KEY = 'spion-names-v1';
const MIN_PLAYERS = 3;

type Phase = 'setup' | 'pass' | 'ready' | 'reveal';
type Round = { word: SpionWord; spy: number; starter: number };

export default function Spion() {
  const { settings } = useSettings();
  const [names, setNames] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<Phase>('setup');
  const [round, setRound] = useState<Round | null>(null);
  const [current, setCurrent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const lastWord = useRef<string | null>(null);
  const flip = useRef(new Animated.Value(1)).current;
  const gear = <SettingsGear game="spion" />;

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
  };

  const startRound = () => {
    if (names.length < MIN_PLAYERS) return;
    // Nicht zweimal hintereinander dasselbe Wort.
    const pool = SPION_WORDS.filter((w) => w.word !== lastWord.current);
    const word = pool[Math.floor(Math.random() * pool.length)];
    lastWord.current = word.word;
    setRound({
      word,
      spy: Math.floor(Math.random() * names.length),
      starter: Math.floor(Math.random() * names.length),
    });
    setCurrent(0);
    setRevealed(false);
    setPhase('pass');
  };

  // Karte umdrehen: zusammenklappen, Inhalt tauschen, wieder aufklappen.
  const animateFlip = (then: () => void) => {
    Animated.timing(flip, { toValue: 0, duration: 140, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(
      () => {
        then();
        Animated.timing(flip, {
          toValue: 1,
          duration: 160,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }).start();
      },
    );
  };

  const reveal = () => {
    if (revealed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    animateFlip(() => setRevealed(true));
  };

  const next = () => {
    animateFlip(() => {
      setRevealed(false);
      if (current + 1 >= names.length) setPhase('ready');
      else setCurrent(current + 1);
    });
  };

  // ---------- Namen eintragen ----------
  if (phase === 'setup' || !round) {
    return (
      <Screen headerRight={gear}>
        <Title>Spion</Title>
        <Text style={styles.text}>
          Alle bekommen dasselbe geheime Wort – nur eine Person nicht: der Spion. Reihum beschreibt
          jeder das Wort mit einem Begriff. Wer ist der Spion?
        </Text>
        <View style={ui.row}>
          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={addName}
            placeholder="Spielername"
            placeholderTextColor="#777"
            returnKeyType="done"
            submitBehavior="submit"
            style={[ui.input, { flex: 1 }]}
          />
          <Pressable onPress={addName} style={styles.addButton}>
            <Text style={styles.addText}>+</Text>
          </Pressable>
        </View>
        {names.map((name, i) => (
          <View key={`${name}-${i}`} style={styles.nameRow}>
            <View style={[styles.dot, { backgroundColor: PLAYER_COLORS[i % PLAYER_COLORS.length] }]} />
            <Text style={styles.nameText} numberOfLines={1}>
              {name}
            </Text>
            <Pressable onPress={() => saveNames(names.filter((_, j) => j !== i))} hitSlop={10}>
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        ))}
        <Button
          label={
            names.length < MIN_PLAYERS
              ? `Mindestens ${MIN_PLAYERS} Spieler eintragen`
              : `Runde starten (${names.length} Spieler)`
          }
          primary
          onPress={startRound}
          disabled={names.length < MIN_PLAYERS}
        />
        <Text style={styles.small}>
          Hilfswort für den Spion: {settings.spionHinweis ? 'an' : 'aus'} (änderbar über ⚙️ oben rechts)
        </Text>
      </Screen>
    );
  }

  // ---------- Handy herumreichen ----------
  if (phase === 'pass') {
    const isSpy = current === round.spy;
    return (
      <Screen headerRight={gear} scroll={false} contentStyle={{ justifyContent: 'center' }}>
        <Text style={styles.progress}>
          Spieler {current + 1} von {names.length}
        </Text>
        <Text style={styles.passTitle}>
          {revealed ? names[current] : `Gib das Handy an ${names[current]}`}
        </Text>
        <Pressable onPress={reveal} disabled={revealed}>
          <Animated.View style={[styles.card, revealed && isSpy && styles.cardSpy, { transform: [{ scaleX: flip }] }]}>
            {!revealed ? (
              <>
                <Text style={styles.cardIcon}>🕵️</Text>
                <Text style={styles.cardHint}>Antippen zum Aufdecken</Text>
                <Text style={styles.cardSmall}>Nur {names[current]} schaut hin!</Text>
              </>
            ) : isSpy ? (
              <>
                <Text style={styles.cardIcon}>🕶️</Text>
                <Text style={styles.cardWord}>Du bist der Spion</Text>
                {settings.spionHinweis ? (
                  <Text style={styles.cardHint}>Hilfswort: {round.word.hint}</Text>
                ) : (
                  <Text style={styles.cardSmall}>Finde heraus, um welches Wort es geht.</Text>
                )}
              </>
            ) : (
              <>
                <Text style={styles.cardSmall}>Das geheime Wort ist</Text>
                <Text style={styles.cardWord}>{round.word.word}</Text>
              </>
            )}
          </Animated.View>
        </Pressable>
        {revealed && (
          <Button
            label={current + 1 >= names.length ? 'Verdecken & fertig' : 'Verdecken & weiter'}
            primary
            onPress={next}
          />
        )}
      </Screen>
    );
  }

  // ---------- Runde läuft / Auflösung ----------
  return (
    <Screen headerRight={gear} scroll={false} contentStyle={{ justifyContent: 'center' }}>
      {phase === 'ready' ? (
        <>
          <Text style={styles.cardIcon}>🗣️</Text>
          <Text style={styles.passTitle}>Alle kennen ihre Rolle</Text>
          <Text style={[styles.text, { textAlign: 'center' }]}>
            {names[round.starter]} beginnt. Reihum nennt jeder einen Begriff zum Wort. Danach stimmt
            ihr ab, wer der Spion ist.
          </Text>
          <Button label="Auflösen" primary onPress={() => setPhase('reveal')} />
          <Button label="Abbrechen & neue Runde" onPress={startRound} />
        </>
      ) : (
        <>
          <Text style={styles.cardSmall}>Der Spion war</Text>
          <Text style={styles.passTitle}>{names[round.spy]}</Text>
          <Text style={styles.cardSmall}>Das Wort war</Text>
          <Text style={styles.passTitle}>{round.word.word}</Text>
          <Button label="Neue Runde" primary onPress={startRound} />
          <Button label="Spieler ändern" onPress={() => setPhase('setup')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { color: '#bbb', fontSize: 16, lineHeight: 22 },
  small: { color: '#777', fontSize: 13, textAlign: 'center' },
  addButton: {
    width: 50,
    alignSelf: 'stretch',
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
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  nameText: { flex: 1, color: '#fff', fontSize: 17 },
  remove: { color: '#888', fontSize: 18 },
  progress: { color: '#888', fontSize: 15, textAlign: 'center' },
  passTitle: { color: '#fff', fontSize: 30, fontWeight: '800', textAlign: 'center' },
  card: {
    minHeight: 300,
    borderRadius: 24,
    backgroundColor: '#2A2A40',
    borderWidth: 3,
    borderColor: '#B388EB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  cardSpy: { backgroundColor: '#3A1F24', borderColor: '#FF5A5F' },
  cardIcon: { fontSize: 64, textAlign: 'center' },
  cardWord: { color: '#fff', fontSize: 36, fontWeight: '800', textAlign: 'center' },
  cardHint: { color: '#fff', fontSize: 20, fontWeight: '600', textAlign: 'center' },
  cardSmall: { color: '#aaa', fontSize: 16, textAlign: 'center' },
});
