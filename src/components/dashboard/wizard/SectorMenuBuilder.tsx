"use client";

import type { Dispatch, SetStateAction } from "react";
import CafeMenuBuilder from "@/components/dashboard/wizard/CafeMenuBuilder";
import { remainingSectorConfigs, type RemainingSectorId, type SectorSettings } from "@/components/dashboard/wizard/sectors";
import type { WizardForm } from "@/components/dashboard/wizard/model";

type Props = {
  form: WizardForm;
  setFormAction: Dispatch<SetStateAction<WizardForm>>;
  onPublish: () => void;
  publishing?: boolean;
  publishProgress?: { percentage: number; label: string } | null;
  onExit: () => void;
  publicPath: string;
  sectorId: RemainingSectorId;
  settingsKey: string;
};

/**
 * Shared-shell builder for the 33 remaining sectors: reuses the Cafe 4-step
 * skeleton (identity/palette, service presets/hours/socials, categories/items,
 * payments/notifications + publish progress + asset cleanup) with the sector's
 * own settings slice, plus sector-specific extra fields. No duplicated builder.
 */
export default function SectorMenuBuilder({ form, setFormAction, onPublish, publishing, publishProgress, onExit, publicPath, sectorId, settingsKey }: Props) {
  const config = remainingSectorConfigs[sectorId];
  const settings = (form as unknown as Record<string, SectorSettings>)[settingsKey] ?? (form.cafe as SectorSettings);
  const updateExtra = (key: string, value: string | boolean) =>
    setFormAction((current) => {
      const slice = ((current as unknown as Record<string, SectorSettings>)[settingsKey] ?? current.cafe) as SectorSettings;
      return { ...current, [settingsKey]: { ...slice, [key]: value } } as WizardForm;
    });
  const extrasSection = (
    <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-label={`${config.label} details`}>
      <div>
        <h3 className="text-sm font-semibold text-stone-900">{config.label} details</h3>
        <p className="mt-1 text-[11px] leading-5 text-stone-500">Sector-specific notes shown to visitors on your public page. Leave blank to hide.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {config.extras.map((extra) => extra.kind === "toggleNote" ? (
          <label key={extra.key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-white p-3.5">
            <input type="checkbox" checked={Boolean((settings as unknown as Record<string, unknown>)[extra.key])} onChange={(event) => updateExtra(extra.key, event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-stone-800" />
            <span><span className="block text-xs font-semibold text-stone-800">{extra.label}</span>{extra.description ? <span className="mt-0.5 block text-[10px] leading-4 text-stone-500">{extra.description}</span> : null}</span>
          </label>
        ) : (
          <label key={extra.key} className="block text-xs font-semibold text-stone-700">{extra.label}
            <input type="text" value={String((settings as unknown as Record<string, unknown>)[extra.key] ?? "")} onChange={(event) => updateExtra(extra.key, event.target.value)} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-normal text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-4 focus:ring-stone-100" />
          </label>
        ))}
      </div>
    </section>
  );
  const proxiedForm: WizardForm = { ...form, cafe: settings };
  const proxiedSetForm: Dispatch<SetStateAction<WizardForm>> = (action) => {
    setFormAction((current) => {
      const next = typeof action === "function" ? (action as (prev: WizardForm) => WizardForm)({ ...current, cafe: ((current as unknown as Record<string, SectorSettings>)[settingsKey] ?? current.cafe) as SectorSettings }) : action;
      const { cafe: _cafe, ...rest } = next as WizardForm & { cafe: SectorSettings };
      return { ...rest, [settingsKey]: _cafe } as WizardForm;
    });
  };
  return <div className="space-y-3">
    <CafeMenuBuilder sectorCopy={{ ...config.builder, ctaLabel: config.ctaLabel }} vibeSuggestions={config.tagSuggestions} categorySuggestions={config.categorySuggestions} form={proxiedForm} setFormAction={proxiedSetForm} onPublish={onPublish} publishing={publishing} publishProgress={publishProgress} onExit={onExit} publicPath={publicPath} />
    {extrasSection}
  </div>;
}
