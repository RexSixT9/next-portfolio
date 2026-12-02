"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      {...props}
      // React 19 warns about inline <script> elements rendered inside components,
      // and hoists them in a way that breaks hydration. next-themes injects its
      // no-flash theme script this way. Using a non-JS type keeps the script as a
      // normal element so server and client markup match. The real no-flash
      // script is in app/layout.tsx. See:
      // https://github.com/pacocoursey/next-themes/issues/387
      scriptProps={{ type: "application/json" }}
    >
      {children}
    </NextThemesProvider>
  );
}
