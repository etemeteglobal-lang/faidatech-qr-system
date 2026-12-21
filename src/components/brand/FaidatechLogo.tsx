"use client";

import { useState } from "react";

type FaidatechLogoProps = {
  className?: string;
  fallbackClassName?: string;
};

export default function FaidatechLogo({ className = "h-8 w-auto", fallbackClassName = "text-sm font-extrabold tracking-tight text-faida-navy" }: FaidatechLogoProps) {
  const [assetFailed, setAssetFailed] = useState(false);

  if (assetFailed) {
    return <span role="img" aria-label="FaidATech" className={fallbackClassName}>FaidATech</span>;
  }

  return <img src="/logo.svg" alt="FaidATech" onError={() => setAssetFailed(true)} className={`max-w-full object-contain ${className}`} />;
}
