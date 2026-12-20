import type { ReactNode } from "react";

export default function DashboardPageHeading({
  eyebrow,
  title,
  description,
  action,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`dashboard-page-heading w-full min-w-0 overflow-visible flex flex-col justify-between border-b border-slate-200/80 sm:flex-row sm:items-end ${compact ? "gap-2 pb-3" : "gap-4 pb-5"}`}>
      <div className="min-w-0 flex-1">
        {eyebrow ? <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-faida-teal">{eyebrow}</p> : null}
        <h1 className={`${eyebrow ? "mt-1.5 " : ""}break-words text-2xl font-semibold tracking-tight text-faida-navy sm:text-[28px]`}>{title}</h1>
        <p className={`${compact ? "mt-1 leading-5" : "mt-1.5 leading-6"} max-w-3xl break-words text-sm text-faida-slate`}>{description}</p>
      </div>
      {action ? <div className="max-w-full shrink-0">{action}</div> : null}
    </div>
  );
}
