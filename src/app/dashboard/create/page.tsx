"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import QRCodeWizard from "@/components/dashboard/QRCodeWizard";

type BoundaryState = { hasError: boolean };

class CreatePageErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Dashboard create page failed to render", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <main className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-slate-900 shadow-sm"><h1 className="text-lg font-bold">This page couldn’t load</h1><p className="mt-2 text-sm leading-6 text-slate-700">The QR builder encountered an invalid or incomplete state. Reload the page or return to your QR library.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">Reload</button><button type="button" onClick={() => window.history.back()} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800">Go back</button></div></main>;
  }
}

export default function CreateQrPage() {
  return <CreatePageErrorBoundary><QRCodeWizard /></CreatePageErrorBoundary>;
}
