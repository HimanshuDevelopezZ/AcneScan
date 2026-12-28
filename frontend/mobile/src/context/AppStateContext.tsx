import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getLocalScanImages,
  removeLocalScanImage,
  saveLocalScanImage,
} from '../lib/localScanImages';

export type SkinTypeOption =
  | 'Oily'
  | 'Dry'
  | 'Combination'
  | 'Normal'
  | 'Sensitive';

export type ScanLabel = 'Blackheads' | 'Whiteheads' | 'Normal';

export type RegionPredictionInput = {
  name: string;
  label: string;
  probs: number[];
};

export type ScanRecord = {
  id: string;
  label: ScanLabel;
  confidence: number;
  acneScore?: number;
  date: string;
  scannedAt?: string;
  imageUri?: string;
  regions?: string[];
};

export type PendingPhoto = {
  uri: string;
  width?: number;
  height?: number;
};

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
};

export type AuthActionResult = {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
};

type DbScanRow = {
  id: string;
  label: ScanLabel;
  confidence: number;
  acne_score: number | null;
  regions: string[] | null;
  scanned_at: string;
};

type AppState = {
  user: AuthUser | null;
  isGuest: boolean;
  isConfigured: boolean;
  authLoading: boolean;
  historyLoading: boolean;
  userName: string;
  setUserName: (name: string) => void;
  skinType: SkinTypeOption;
  setSkinType: (type: SkinTypeOption) => void;
  scans: ScanRecord[];
  addScan: (
    scan: ScanRecord,
    regionPredictions?: RegionPredictionInput[]
  ) => Promise<void>;
  deleteScan: (id: string) => Promise<void>;
  refreshHistory: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
  pendingPhoto: PendingPhoto | null;
  setPendingPhoto: (photo: PendingPhoto | null) => void;
};

const VALID_SKIN_TYPES: SkinTypeOption[] = [
  'Oily',
  'Dry',
  'Combination',
  'Normal',
  'Sensitive',
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MISSING_CONFIG_MESSAGE =
  'Database not configured yet. Add your Supabase URL and anon key in frontend/mobile/.env and restart Expo.';

function formatDisplayDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function fallbackNameFromEmail(email?: string | null): string {
  const prefix = (email ?? '').split('@')[0]?.trim();
  if (!prefix) return 'User';
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [userName, setUserName] = useState('Alex');
  const [skinType, setSkinTypeState] = useState<SkinTypeOption>('Combination');
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [pendingPhoto, setPendingPhoto] = useState<PendingPhoto | null>(null);

  const loadUserData = useCallback(async (session: Session) => {
    if (!supabase) return;
    const authUser = session.user;
    const metaName =
      typeof authUser.user_metadata?.display_name === 'string'
        ? authUser.user_metadata.display_name.trim()
        : '';
    const initialDisplayName =
      metaName || fallbackNameFromEmail(authUser.email);

    setUser({
      id: authUser.id,
      email: authUser.email ?? '',
      displayName: initialDisplayName,
    });
    setUserName(initialDisplayName);
    setIsGuest(false);
    setHistoryLoading(true);

    try {
      const [profileRes, scansRes, localImages] = await Promise.all([
        supabase
          .from('profiles')
          .select('display_name, skin_type')
          .eq('id', authUser.id)
          .maybeSingle(),
        supabase
          .from('scan_records')
          .select('id, label, confidence, acne_score, regions, scanned_at')
          .eq('user_id', authUser.id)
          .order('scanned_at', { ascending: false }),
        getLocalScanImages(),
      ]);

      if (profileRes.data) {
        const dbName = profileRes.data.display_name?.trim();
        if (dbName) {
          setUserName(dbName);
          setUser({
            id: authUser.id,
            email: authUser.email ?? '',
            displayName: dbName,
          });
        }
        if (
          profileRes.data.skin_type &&
          VALID_SKIN_TYPES.includes(profileRes.data.skin_type as SkinTypeOption)
        ) {
          setSkinTypeState(profileRes.data.skin_type as SkinTypeOption);
        }
      } else if (!profileRes.error) {
        // Ensure a profile row exists even if the signup trigger was added later
        await supabase.from('profiles').upsert({
          id: authUser.id,
          display_name: initialDisplayName,
          skin_type: 'Combination',
        });
      }

      if (scansRes.error) {
        console.warn('[AcneScan] failed to load scan history:', scansRes.error.message);
        setScans([]);
      } else {
        const rows = (scansRes.data ?? []) as DbScanRow[];
        setScans(
          rows.map((row) => ({
            id: row.id,
            label: row.label,
            confidence: row.confidence,
            acneScore: row.acne_score ?? undefined,
            date: formatDisplayDate(row.scanned_at),
            scannedAt: row.scanned_at,
            regions: row.regions ?? [],
            // Photos stay on-device only — attached from local AsyncStorage map if present
            imageUri: localImages[row.id],
          }))
        );
      }
    } catch (err) {
      console.warn('[AcneScan] error loading user data:', err);
      setScans([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!active) return;
        if (session) {
          await loadUserData(session);
        }
      })
      .catch((err) => {
        console.warn('[AcneScan] session restore error:', err);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setScans([]);
        setSkinTypeState('Combination');
      } else if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        if (event === 'SIGNED_IN') {
          void loadUserData(session);
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadUserData]);

  const refreshHistory = useCallback(async () => {
    if (!supabase || !user) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      await loadUserData(session);
    }
  }, [loadUserData, user]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: MISSING_CONFIG_MESSAGE };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error || !data.session) {
        return {
          ok: false,
          error: error?.message ?? 'Invalid email or password.',
        };
      }

      await loadUserData(data.session);
      return { ok: true };
    },
    [loadUserData]
  );

  const signUp = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: MISSING_CONFIG_MESSAGE };
      }

      const cleanName = name.trim();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            display_name: cleanName,
          },
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (!data.session) {
        return { ok: true, needsEmailConfirmation: true };
      }

      await loadUserData(data.session);
      return { ok: true };
    },
    [loadUserData]
  );

  const signOut = useCallback(async () => {
    if (supabase && user) {
      await supabase.auth.signOut().catch((err) => {
        console.warn('[AcneScan] sign out error:', err);
      });
    }
    setUser(null);
    setIsGuest(false);
    setUserName('Alex');
    setSkinTypeState('Combination');
    setScans([]);
    setPendingPhoto(null);
  }, [user]);

  const continueAsGuest = useCallback(() => {
    setUser(null);
    setIsGuest(true);
    setUserName('Alex');
    setSkinTypeState('Combination');
    setScans([]);
    setPendingPhoto(null);
  }, []);

  const setSkinType = useCallback(
    (type: SkinTypeOption) => {
      setSkinTypeState(type);
      if (supabase && user) {
        supabase
          .from('profiles')
          .update({ skin_type: type })
          .eq('id', user.id)
          .then(({ error }) => {
            if (error) {
              console.warn('[AcneScan] failed to update skin type:', error.message);
            }
          });
      }
    },
    [user]
  );

  const addScan = useCallback(
    async (
      scan: ScanRecord,
      regionPredictions?: RegionPredictionInput[]
    ) => {
      const scannedAt = scan.scannedAt ?? new Date().toISOString();
      const optimisticScan: ScanRecord = { ...scan, scannedAt };

      setScans((prev) => [optimisticScan, ...prev]);

      // Guest / offline mode: keep local thumbnail in memory only
      if (!supabase || !user) {
        return;
      }

      try {
        const clampedConfidence = Math.min(
          99,
          Math.max(50, Math.round(scan.confidence))
        );
        const safeAcneScore = Math.min(
          1,
          Math.max(0, scan.acneScore ?? (scan.label === 'Normal' ? 1 - clampedConfidence / 100 : clampedConfidence / 100))
        );

        const { data, error } = await supabase
          .from('scan_records')
          .insert({
            user_id: user.id,
            label: scan.label,
            confidence: clampedConfidence,
            acne_score: safeAcneScore,
            regions: scan.regions ?? [],
            scanned_at: scannedAt,
          })
          .select('id, scanned_at')
          .single();

        if (error || !data) {
          console.warn('[AcneScan] failed to save scan to Supabase:', error?.message);
          return;
        }

        const savedId = data.id as string;

        // Swap temporary ID with real Supabase UUID so deletes/lookups match the DB
        setScans((prev) =>
          prev.map((item) =>
            item.id === scan.id
              ? { ...item, id: savedId, scannedAt: data.scanned_at as string }
              : item
          )
        );

        // Save local image URI strictly on-device, keyed by the DB scan ID
        if (scan.imageUri) {
          await saveLocalScanImage(savedId, scan.imageUri);
        }

        // Save optional 5-zone model predictions
        if (regionPredictions && regionPredictions.length > 0) {
          const regionRows = regionPredictions.map((r) => ({
            scan_id: savedId,
            region_name: r.name,
            top_label: r.label,
            prob_normal: r.probs[0] ?? 0,
            prob_whiteheads: r.probs[1] ?? 0,
            prob_blackheads: r.probs[2] ?? 0,
          }));
          const { error: regionErr } = await supabase
            .from('region_predictions')
            .insert(regionRows);
          if (regionErr) {
            console.warn(
              '[AcneScan] failed to save region predictions:',
              regionErr.message
            );
          }
        }
      } catch (err) {
        console.warn('[AcneScan] error saving scan:', err);
      }
    },
    [user]
  );

  const deleteScan = useCallback(
    async (id: string) => {
      setScans((prev) => prev.filter((item) => item.id !== id));
      await removeLocalScanImage(id);

      if (supabase && user && UUID_REGEX.test(id)) {
        const { error } = await supabase
          .from('scan_records')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id);
        if (error) {
          console.warn('[AcneScan] failed to delete scan:', error.message);
        }
      }
    },
    [user]
  );

  return (
    <AppStateContext.Provider
      value={{
        user,
        isGuest,
        isConfigured: isSupabaseConfigured,
        authLoading,
        historyLoading,
        userName,
        setUserName,
        skinType,
        setSkinType,
        scans,
        addScan,
        deleteScan,
        refreshHistory,
        signIn,
        signUp,
        signOut,
        continueAsGuest,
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
