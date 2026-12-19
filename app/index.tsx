import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Neue Spiele hier eintragen: href muss zu einer Datei in app/ passen.
const GAMES = [
  {
    href: '/fingerwahl',
    title: 'Fingerwahl',
    description: 'Alle legen einen Finger auf – einer wird ausgewählt.',
    emoji: '👆',
    color: '#FF5A5F',
  },
  {
    href: '/gluecksrad',
    title: 'Glücksrad',
    description: 'Namen eintragen, drehen – das Rad entscheidet.',
    emoji: '🎡',
    color: '#4D9DE0',
  },
  {
    href: '/spion',
    title: 'Spion',
    description: 'Alle kennen das Wort – bis auf einen. Wer ist der Spion?',
    emoji: '🕵️',
    color: '#B388EB',
  },
  {
    href: '/muenzwurf',
    title: 'Münzwurf',
    description: 'Kopf oder Zahl?',
    emoji: '🪙',
    color: '#FFC857',
  },
  {
    href: '/wuerfel',
    title: 'Würfel',
    description: 'Beliebig viele Würfel, W4 bis W100 oder frei.',
    emoji: '🎲',
    color: '#3DDC97',
  },
  {
    href: '/zufallszahl',
    title: 'Zufallszahl',
    description: 'Eine Zahl zwischen von und bis auslosen.',
    emoji: '🔢',
    color: '#FF8C42',
  },
] as const;

export default function Home() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Spielabend</Text>
          <Link href="/einstellungen" asChild>
            <Pressable hitSlop={12} accessibilityLabel="Einstellungen">
              <Text style={styles.gear}>⚙️</Text>
            </Pressable>
          </Link>
        </View>
        {GAMES.map((g) => (
          <Link key={g.href} href={g.href} asChild>
            <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <View style={[styles.icon, { backgroundColor: g.color }]}>
                <Text style={styles.emoji}>{g.emoji}</Text>
              </View>
              <View style={styles.text}>
                <Text style={styles.cardTitle}>{g.title}</Text>
                <Text style={styles.cardDesc}>{g.description}</Text>
              </View>
            </Pressable>
          </Link>
        ))}
        <Text style={styles.soon}>Weitere Spiele folgen …</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { color: '#fff', fontSize: 34, fontWeight: '800' },
  gear: { fontSize: 28 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 18,
    padding: 16,
  },
  pressed: { opacity: 0.7 },
  icon: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 28 },
  text: { flex: 1 },
  cardTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  cardDesc: { color: '#aaa', fontSize: 15, marginTop: 2 },
  soon: { color: '#666', textAlign: 'center', marginTop: 12 },
});
