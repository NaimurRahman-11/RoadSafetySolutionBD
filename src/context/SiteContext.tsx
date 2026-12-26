import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { INITIAL_SETTINGS } from '../data/seedProjects';
import { dataService } from '../lib/dataService';
import type { SiteSettings } from '../types';

interface SiteContextValue {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
  dataVersion: number;
  notifyDataChanged: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [dataVersion, setDataVersion] = useState(0);

  const refreshSettings = useCallback(async () => {
    try {
      const s = await dataService.getSettings();
      setSettings(s);
    } catch {
      // keep fallback settings
    }
  }, []);

  const notifyDataChanged = useCallback(() => {
    setDataVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings, dataVersion]);

  return (
    <SiteContext.Provider value={{ settings, refreshSettings, dataVersion, notifyDataChanged }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
