import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GAME_SETTINGS, isGameId, SettingsSections } from '../components/GameSettings';

// Ohne Parameter: alle Einstellungen (aus dem Startmenü).
// Mit ?spiel=<id>: nur die Einstellungen dieses Spiels (Zahnrad im Spiel).
export default function Einstellungen() {
  const { spiel } = useLocalSearchParams<{ spiel?: string }>();
  const only = isGameId(spiel) ? spiel : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
        <Text style={styles.backText}>‹ Zurück</Text>
      </Pressable>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Einstellungen</Text>
        {only && <Text style={styles.subtitle}>{GAME_SETTINGS[only].title}</Text>}
        <SettingsSections only={only} showHeadings={!only} />
        {only && (
          <Text style={styles.note}>Diese Einstellungen findest du auch im Startmenü unter ⚙️.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  back: { alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 8 },
  backText: { color: '#fff', fontSize: 18 },
  content: { padding: 20, gap: 12 },
  title: { color: '#fff', fontSize: 34, fontWeight: '800' },
  subtitle: { color: '#aaa', fontSize: 20, fontWeight: '600', marginBottom: 4 },
  note: { color: '#666', fontSize: 13, textAlign: 'center', marginTop: 8 },
});
