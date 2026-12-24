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

const noopSubscribe = () => () => {};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(HOLIDAY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HOLIDAY_CHANGE_EVENT, callback);
  };
}

function getStoredSnapshot(): string | null {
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
    try {
      window.localStorage.setItem(HOLIDAY_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors; the event still updates this session.
    }
    window.dispatchEvent(new Event(HOLIDAY_CHANGE_EVENT));
  }, []);

  const toggleFestive = React.useCallback(() => {
    setFestiveEnabled(!isFestive(getStoredSnapshot()));
  }, [setFestiveEnabled]);

  const value = React.useMemo(
    () => ({ festiveEnabled, setFestiveEnabled, toggleFestive, mounted }),
    [festiveEnabled, setFestiveEnabled, toggleFestive, mounted]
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
