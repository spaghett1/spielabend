import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// App-Einstellungen. Werden auf dem Handy gespeichert und bleiben nach dem Schließen erhalten.
export type Settings = {
  // Schaltet bei der Fingerwahl den Nacheinander-Modus frei (Standard bleibt das Original).
  fingerwahlNacheinander: boolean;
  // Spion: Der Spion bekommt ein Hilfswort (Standard: aus = bekommt nichts).
  spionHinweis: boolean;
};

const DEFAULTS: Settings = {
  fingerwahlNacheinander: false,
  spionHinweis: false,
};

const STORAGE_KEY = 'settings-v1';

type SettingsContextValue = {
  settings: Settings;
  updateSettings: (changes: Partial<Settings>) => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULTS,
  updateSettings: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
      })
      .catch(() => {});
  }, []);

  const updateSettings = (changes: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...changes };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
