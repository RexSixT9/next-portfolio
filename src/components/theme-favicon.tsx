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
    // Wait until holiday state is resolved so the pre-paint favicon isn't
    // reset to the non-holiday variant for a frame during hydration.
    if (!resolvedTheme || !mounted) return;
    applyFaviconTheme(resolvedTheme === "dark", festiveEnabled);
  }, [resolvedTheme, festiveEnabled, mounted]);

  return null;
}
