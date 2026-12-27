"use client";

import * as React from "react";

/**
 * SSR-safe media query value via useSyncExternalStore. Returns `serverSnapshot`
 * during SSR/hydration, then the real value on the client without a state flash.
 */
export function useMediaQuery(query: string, serverSnapshot = false): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onStoreChange);
      return () => mediaQuery.removeEventListener("change", onStoreChange);
    },
    [query]
  );

  const getSnapshot = React.useCallback(
    () => window.matchMedia(query).matches,
    [query]
  );

  return React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => serverSnapshot
  );
}

function subscribeVisibility(onStoreChange: () => void) {
  document.addEventListener("visibilitychange", onStoreChange);
  return () => document.removeEventListener("visibilitychange", onStoreChange);
}

function getVisibleSnapshot(): boolean {
  return document.visibilityState === "visible";
}

/** True while the document is visible; false while the tab is hidden. */
export function useDocumentVisible(): boolean {
  return React.useSyncExternalStore(
    subscribeVisibility,
    getVisibleSnapshot,
    () => true
  );
}
