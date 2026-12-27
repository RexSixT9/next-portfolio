"use client";

import * as React from "react";

export const HOLIDAY_STORAGE_KEY = "festive-mode";
const HOLIDAY_CHANGE_EVENT = "holiday-mode-change";

/** Festive mode is on by default between Dec 20 and Jan 5, unless overridden. */
export function isHolidayWindow(date: Date = new Date()): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 20) || (month === 0 && day <= 5);
}

/** New Year window: Dec 31 – Jan 5. */
export function isNewYearWindow(date: Date = new Date()): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 31) || (month === 0 && day <= 5);
}

/** e.g. "2026 → 2027" — handles the Jan 1–5 side of the transition. */
export function getNewYearTransition(date: Date = new Date()): {
  from: number;
  to: number;
} {
  const from = date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
  return { from, to: from + 1 };
}

const noopSubscribe = () => () => {};

// In-memory override so toggling still works when localStorage is blocked.
let memoryFestiveValue: string | null | undefined = undefined;

function subscribe(callback: () => void) {
  const onStorage = () => {
    // Cross-tab change: drop the local override and re-read storage.
    memoryFestiveValue = undefined;
    callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(HOLIDAY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(HOLIDAY_CHANGE_EVENT, callback);
  };
}

function getStoredSnapshot(): string | null {
  if (memoryFestiveValue !== undefined) return memoryFestiveValue;
  try {
    return window.localStorage.getItem(HOLIDAY_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function isFestive(stored: string | null): boolean {
  return stored === null ? isHolidayWindow() : stored === "true";
}

interface HolidayContextValue {
  festiveEnabled: boolean;
  setFestiveEnabled: (enabled: boolean) => void;
  toggleFestive: () => void;
  /** False during SSR/hydration, true once client storage is resolved. */
  mounted: boolean;
  /** True when the visitor has explicitly toggled festive mode on/off. */
  hasExplicitPreference: boolean;
}

const HolidayContext = React.createContext<HolidayContextValue | null>(null);

export function HolidayProvider({ children }: { children: React.ReactNode }) {
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const stored = React.useSyncExternalStore(
    subscribe,
    getStoredSnapshot,
    getServerSnapshot
  );
  const festiveEnabled = mounted && isFestive(stored);

  const setFestiveEnabled = React.useCallback((enabled: boolean) => {
    const nextValue = String(enabled);
    memoryFestiveValue = nextValue;
    try {
      window.localStorage.setItem(HOLIDAY_STORAGE_KEY, nextValue);
    } catch {
      // Ignore storage errors; the in-memory override still updates the UI.
    }
    window.dispatchEvent(new Event(HOLIDAY_CHANGE_EVENT));
  }, []);

  const toggleFestive = React.useCallback(() => {
    setFestiveEnabled(!festiveEnabled);
  }, [festiveEnabled, setFestiveEnabled]);

  const hasExplicitPreference = mounted && stored !== null;

  const value = React.useMemo(
    () => ({
      festiveEnabled,
      setFestiveEnabled,
      toggleFestive,
      mounted,
      hasExplicitPreference,
    }),
    [
      festiveEnabled,
      setFestiveEnabled,
      toggleFestive,
      mounted,
      hasExplicitPreference,
    ]
  );

  return (
    <HolidayContext.Provider value={value}>{children}</HolidayContext.Provider>
  );
}

export function useHoliday(): HolidayContextValue {
  const context = React.useContext(HolidayContext);
  if (!context) {
    throw new Error("useHoliday must be used within a HolidayProvider");
  }
  return context;
}
