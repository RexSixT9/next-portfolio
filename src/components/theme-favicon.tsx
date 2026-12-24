"use client";

import { useHoliday } from "@/components/holiday/holiday-provider";
import { useTheme } from "next-themes";
import * as React from "react";

function applyFaviconTheme(isDark: boolean, festive: boolean) {
  document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.includes("favicon-holiday-light"))
      link.media = festive && !isDark ? "all" : "not all";
    else if (href.includes("favicon-holiday-dark"))
      link.media = festive && isDark ? "all" : "not all";
    else if (href.includes("favicon-dark"))
      link.media = isDark && !festive ? "all" : "not all";
    else if (href.includes("favicon-light"))
      link.media = !isDark && !festive ? "all" : "not all";
  });
}

export function ThemeFavicon() {
  const { resolvedTheme } = useTheme();
  const { festiveEnabled, mounted } = useHoliday();

  React.useEffect(() => {
    if (!resolvedTheme) return;
    applyFaviconTheme(resolvedTheme === "dark", mounted && festiveEnabled);
  }, [resolvedTheme, festiveEnabled, mounted]);

  return null;
}
