import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../lib/settings';

export default function Einstellungen() {
  const { settings, updateSettings } = useSettings();

  return (
    <SafeAreaView style={styles.container}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
        <Text style={styles.backText}>‹ Zurück</Text>
      </Pressable>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Einstellungen</Text>

        <Text style={styles.section}>Fingerwahl</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Nacheinander-Modus</Text>
            <Text style={styles.rowDesc}>
              Jeder tippt der Reihe nach einmal aufs Display. Gut für mehr als 5 Leute. Im Spiel
              kannst du dann zwischen Original und Nacheinander wechseln – das Original bleibt
              Standard.
            </Text>
          </View>
          <Switch
            value={settings.fingerwahlNacheinander}
            onValueChange={(v) => updateSettings({ fingerwahlNacheinander: v })}
          />
        </View>

        <Text style={styles.section}>Spion</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Hilfswort für den Spion</Text>
            <Text style={styles.rowDesc}>
              Der Spion sieht ein Hilfswort, das grob in die Richtung des gesuchten Worts zeigt.
              Aus: Der Spion bekommt gar nichts.
            </Text>
          </View>
          <Switch
            value={settings.spionHinweis}
            onValueChange={(v) => updateSettings({ spionHinweis: v })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  back: { alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 8 },
  backText: { color: '#fff', fontSize: 18 },
  content: { padding: 20, gap: 12 },
  title: { color: '#fff', fontSize: 34, fontWeight: '800', marginBottom: 8 },
  section: { color: '#888', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', marginTop: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
  },
  rowText: { flex: 1 },
  rowTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
  rowDesc: { color: '#aaa', fontSize: 14, marginTop: 4, lineHeight: 19 },
});
