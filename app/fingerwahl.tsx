import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { FingerwahlOriginal } from '../components/FingerwahlOriginal';
import { FingerwahlNacheinander } from '../components/FingerwahlNacheinander';
import { useSettings } from '../lib/settings';
import { SettingsGear } from '../components/GameSettings';

type Mode = 'original' | 'nacheinander';

export default function Fingerwahl() {
  const { settings } = useSettings();
  const [chosenMode, setChosenMode] = useState<Mode>('original');
  // Der Nacheinander-Modus ist nur wählbar, wenn er in den Einstellungen freigeschaltet ist.
  const mode: Mode = settings.fingerwahlNacheinander ? chosenMode : 'original';

  const header = (
    <View>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
          <Text style={styles.backText}>‹ Zurück</Text>
        </Pressable>
        <SettingsGear game="fingerwahl" />
      </View>
      {settings.fingerwahlNacheinander && (
        <View style={styles.segment}>
          <SegmentButton label="Original" active={mode === 'original'} onPress={() => setChosenMode('original')} />
          <SegmentButton
            label="Nacheinander"
            active={mode === 'nacheinander'}
            onPress={() => setChosenMode('nacheinander')}
          />
        </View>
      )}
    </View>
  );

  return mode === 'original' ? (
    <FingerwahlOriginal header={header} />
  ) : (
    <FingerwahlNacheinander header={header} />
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.segmentButton, active && styles.segmentActive]}>
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { paddingHorizontal: 20, paddingVertical: 8 },
  backText: { color: '#fff', fontSize: 18 },
  segment: {
    flexDirection: 'row',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 3,
    marginTop: 4,
  },
  segmentButton: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: 9 },
  segmentActive: { backgroundColor: '#fff' },
  segmentText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  segmentTextActive: { color: '#111' },
});
