import React, { createContext, useContext, useState } from 'react';

export type SkinTypeOption =
  | 'Oily'
  | 'Dry'
  | 'Combination'
  | 'Normal'
  | 'Sensitive';

export type ScanRecord = {
  id: string;
  label: 'Blackheads' | 'Whiteheads' | 'Normal';
  confidence: number;
  date: string;
  imageUri?: string;
  regions?: string[];
};

export type PendingPhoto = {
  uri: string;
  width?: number;
  height?: number;
};

type AppState = {
  userName: string;
  setUserName: (name: string) => void;
  skinType: SkinTypeOption;
  setSkinType: (type: SkinTypeOption) => void;
  scans: ScanRecord[];
  addScan: (scan: ScanRecord) => void;
  deleteScan: (id: string) => void;
  pendingPhoto: PendingPhoto | null;
  setPendingPhoto: (photo: PendingPhoto | null) => void;
};

const INITIAL_SCANS: ScanRecord[] = [
  {
    id: 'scan-1',
    label: 'Blackheads',
    confidence: 87,
    date: 'Dec 11, 2026',
    regions: ['forehead', 'nose'],
  },
  {
    id: 'scan-2',
    label: 'Whiteheads',
    confidence: 82,
    date: 'Dec 4, 2026',
    regions: ['left cheek', 'chin'],
  },
  {
    id: 'scan-3',
    label: 'Normal',
    confidence: 92,
    date: 'Nov 26, 2026',
  },
];

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState('Alex');
  const [skinType, setSkinType] = useState<SkinTypeOption>('Combination');
  const [scans, setScans] = useState<ScanRecord[]>(INITIAL_SCANS);
  const [pendingPhoto, setPendingPhoto] = useState<PendingPhoto | null>(null);

  const addScan = (scan: ScanRecord) => {
    setScans((prev) => [scan, ...prev]);
  };

  const deleteScan = (id: string) => {
    setScans((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <AppStateContext.Provider
      value={{
        userName,
        setUserName,
        skinType,
        setSkinType,
        scans,
        addScan,
        deleteScan,
        pendingPhoto,
        setPendingPhoto,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
