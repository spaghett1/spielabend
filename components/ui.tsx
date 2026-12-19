import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

// Gemeinsame Bausteine für die Spiele-Screens.

export function Screen({
  children,
  scroll = true,
  contentStyle,
  headerRight,
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  // z. B. <SettingsGear game="..." /> für Spiele mit Einstellungen
  headerRight?: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <BackButton />
        {headerRight}
      </View>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function BackButton() {
  return (
    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
      <Text style={styles.backText}>‹ Zurück</Text>
    </Pressable>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  primary,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        primary && styles.buttonPrimary,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 },
        style,
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

// Auswahl-Chip, z. B. für W4/W6/W8 beim Würfeln.
export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

// − Wert + zum Einstellen kleiner Zahlen.
export function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={[styles.stepButton, value <= min && { opacity: 0.4 }]}
        hitSlop={6}
      >
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        style={[styles.stepButton, value >= max && { opacity: 0.4 }]}
        hitSlop={6}
      >
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

export const ui = StyleSheet.create({
  label: { color: '#888', fontSize: 14, fontWeight: '600', textTransform: 'uppercase' },
  card: { backgroundColor: '#1E1E1E', borderRadius: 16, padding: 16 },
  input: {
    backgroundColor: '#1E1E1E',
    color: '#fff',
    fontSize: 17,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#111111' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { paddingHorizontal: 20, paddingVertical: 8 },
  backText: { color: '#fff', fontSize: 18 },
  content: { padding: 20, gap: 16, paddingBottom: 60 },
  title: { color: '#fff', fontSize: 34, fontWeight: '800' },
  button: {
    flexGrow: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: '#fff' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700', textAlign: 'center' },
  buttonTextPrimary: { color: '#111' },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#1E1E1E',
    minWidth: 54,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  chipTextActive: { color: '#111' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { color: '#fff', fontSize: 26, fontWeight: '700', marginTop: -2 },
  stepValue: { color: '#fff', fontSize: 24, fontWeight: '800', minWidth: 36, textAlign: 'center' },
});
