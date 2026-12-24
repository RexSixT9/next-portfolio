"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { getServerSnapshot, getSeenSnapshot } from "@/components/holiday/welcome-storage";

// Keeps the Radix Dialog runtime out of the initial bundle for returning visitors.
const WelcomeDialog = dynamic(
  () => import("@/components/holiday/welcome-dialog").then((m) => m.WelcomeDialog),
  { ssr: false }
);

const noopSubscribe = () => () => {};

export function WelcomeModal() {
  const { mounted } = useHoliday();
  const seen = React.useSyncExternalStore(
    noopSubscribe,
    getSeenSnapshot,
    getServerSnapshot
  );
  const [dismissed, setDismissed] = React.useState(false);

  if (!mounted || seen || dismissed) return null;

  return <WelcomeDialog onDismiss={() => setDismissed(true)} />;
}
