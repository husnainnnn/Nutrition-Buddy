// Per-user data store, client-side only.
// Demo mode (the only mode in the day-1 scaffold): everything in
// localStorage under one key. A Supabase mode can be layered on later
// with the same shape — the store is the single place that would change.

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { buildDemoState } from "./demo-data";
import { emptyState, profileComplete, type AppState, type PhotoAnalysis, type Profile, type Settings } from "./types";

const STORAGE_KEY = "nb-data-v1";

function loadStored(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== "object" || !parsed.profile) return null;
    // States saved before photo analysis (Tue 1 Dec) have no analyses list.
    return { ...parsed, analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [] };
  } catch {
    return null;
  }
}

interface DataContextValue {
  state: AppState;
  ready: boolean;
  updateProfile: (patch: Partial<Profile>) => void;
  setProfile: (p: Profile) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  addAnalysis: (a: PhotoAnalysis) => void;
  removeAnalysis: (id: string) => void;
  loadDemoData: () => void;
  clearAllData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  // Lazy init reads localStorage during the first client render. The first
  // render is the same on server and client (the loading state below),
  // because `ready` starts false either way — so no hydration mismatch.
  const [state, setState] = useState<AppState>(() => loadStored() ?? emptyState());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Mark mounted on the next frame; the gate renders the loading state
    // until then so the shell never flashes half-loaded content.
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked — the app still works for the session.
    }
  }, [state, ready]);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const setProfile = useCallback((p: Profile) => {
    setState((s) => ({ ...s, profile: p }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const addAnalysis = useCallback((a: PhotoAnalysis) => {
    // Newest first, capped at 30 so downscaled photos can't bloat storage.
    setState((s) => ({ ...s, analyses: [a, ...s.analyses].slice(0, 30) }));
  }, []);

  const removeAnalysis = useCallback((id: string) => {
    setState((s) => ({ ...s, analyses: s.analyses.filter((a) => a.id !== id) }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState(buildDemoState());
  }, []);

  const clearAllData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(emptyState());
  }, []);

  return (
    <DataContext.Provider
      value={{ state, ready, updateProfile, setProfile, updateSettings, addAnalysis, removeAnalysis, loadDemoData, clearAllData }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}

export { profileComplete };
