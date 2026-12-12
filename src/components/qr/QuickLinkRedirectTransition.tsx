"use client";

import { useEffect } from "react";
import FaidatechSystemMark from "@/components/qr/FaidatechSystemMark";

type QuickLinkRedirectTransitionProps = {
  destination: string;
  title: string;
};

export default function QuickLinkRedirectTransition({
  destination,
  title,
}: QuickLinkRedirectTransitionProps) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => window.location.replace(destination), reducedMotion ? 0 : 1900);
    return () => window.clearTimeout(timeout);
  }, [destination]);

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center gap-7 bg-white px-6 text-center text-slate-900">
      <FaidatechSystemMark
        size={68}
        animationDurationMs={1800}
        title="Faidatech"
        className="h-auto max-w-full"
      />
      <div className="space-y-2">
        <h1 className="text-lg font-semibold">Opening {title}</h1>
        <p className="text-sm text-slate-600">Taking you to the link you scanned.</p>
      </div>
      <a
        href={destination}
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
      >
        Continue now
      </a>
    </main>
  );
}
