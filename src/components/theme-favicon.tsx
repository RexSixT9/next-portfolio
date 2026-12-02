"use client";

import { useTheme } from "next-themes";
import * as React from "react";

function applyFaviconTheme(isDark: boolean) {
  document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
    const href = link.getAttribute("href");

    if (!href) return;

    if (href.includes("favicon-dark")) {
      link.media = isDark ? "all" : "not all";
    } else if (href.includes("favicon-light")) {
      link.media = isDark ? "not all" : "all";
    }
  });
}

export function ThemeFavicon() {
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    if (!resolvedTheme) return;
    applyFaviconTheme(resolvedTheme === "dark");
  }, [resolvedTheme]);

  return null;
}
