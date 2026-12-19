import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Settings, useSettings } from '../lib/settings';

// Alle Spiel-Einstellungen an einer Stelle.
// Die zentrale Einstellungsseite zeigt alle Abschnitte; das Zahnrad im Spiel zeigt nur den
// Abschnitt dieses Spiels. Beide lesen und schreiben dieselben Werte über useSettings().
//
// Neues Spiel mit Einstellungen:
//   1. Wert in lib/settings.tsx (Settings + DEFAULTS) ergänzen
//   2. Abschnitt hier in GAME_SETTINGS eintragen
//   3. Im Spiel <SettingsGear game="..." /> oben rechts einbauen

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

type SettingRow = { key: BoolKey; title: string; description: string };

export const GAME_SETTINGS = {
  fingerwahl: {
    title: 'Fingerwahl',
    rows: [
      {
        key: 'fingerwahlNacheinander',
        title: 'Nacheinander-Modus',
        description:
          'Jeder tippt der Reihe nach einmal aufs Display. Gut für mehr als 5 Leute. Im Spiel kannst du dann zwischen Original und Nacheinander wechseln – das Original bleibt Standard.',
      },
    ],
  },
  spion: {
    title: 'Spion',
    rows: [
      {
        key: 'spionHinweis',
        title: 'Hilfswort für den Spion',
        description:
          'Der Spion sieht ein Hilfswort, das grob in die Richtung des gesuchten Worts zeigt. Aus: Der Spion bekommt gar nichts.',
      },
    ],
  },
} satisfies Record<string, { title: string; rows: SettingRow[] }>;

export type GameId = keyof typeof GAME_SETTINGS;

export function isGameId(value: unknown): value is GameId {
  return typeof value === 'string' && value in GAME_SETTINGS;
}

// Zeigt die Einstellungs-Abschnitte – alle oder nur die eines Spiels.
export function SettingsSections({ only, showHeadings = true }: { only?: GameId; showHeadings?: boolean }) {
  const { settings, updateSettings } = useSettings();
  const games = (Object.keys(GAME_SETTINGS) as GameId[]).filter((g) => !only || g === only);

  return (
    <>
      {games.map((game) => (
        <View key={game} style={styles.section}>
          {showHeadings && <Text style={styles.heading}>{GAME_SETTINGS[game].title}</Text>}
          {(GAME_SETTINGS[game].rows as SettingRow[]).map((row) => (
            <View key={row.key} style={styles.row}>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{row.title}</Text>
                <Text style={styles.rowDesc}>{row.description}</Text>
              </View>
              <Switch value={settings[row.key]} onValueChange={(v) => updateSettings({ [row.key]: v })} />
            </View>
          ))}
        </View>
      ))}
    </>
  );
}

// Zahnrad oben rechts im Spiel: öffnet die Einstellungen nur für dieses Spiel.
export function SettingsGear({ game }: { game: GameId }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/einstellungen', params: { spiel: game } })}
      hitSlop={12}
      accessibilityLabel={`Einstellungen für ${GAME_SETTINGS[game].title}`}
      style={styles.gear}
    >
      <Text style={styles.gearText}>⚙️</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  heading: { color: '#888', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', marginTop: 8 },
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
  gear: { paddingHorizontal: 20, paddingVertical: 6 },
  gearText: { fontSize: 24 },
});
