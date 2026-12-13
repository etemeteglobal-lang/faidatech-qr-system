export type VCardIconName =
  | "phone"
  | "email"
  | "website"
  | "location"
  | "telegram"
  | "whatsapp"
  | "linkedin"
  | "x"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "meeting"
  | "certificate"
  | "link";

const platformColors: Partial<Record<VCardIconName, string>> = {
  telegram: "#229ED9",
  whatsapp: "#25A45A",
  linkedin: "#0A66C2",
  x: "#111827",
  instagram: "#C13584",
  youtube: "#E62117",
  tiktok: "#111827",
  meeting: "#3B82F6",
};

export function socialIconForPlatform(platform: string): VCardIconName {
  const value = platform.toLowerCase().replace(/[^a-z]/g, "");
  if (value.includes("telegram")) return "telegram";
  if (value.includes("whatsapp")) return "whatsapp";
  if (value.includes("linkedin")) return "linkedin";
  if (value === "x" || value.includes("twitter")) return "x";
  if (value.includes("instagram")) return "instagram";
  if (value.includes("youtube")) return "youtube";
  if (value.includes("tiktok")) return "tiktok";
  if (value.includes("meeting") || value.includes("calendar") || value.includes("schedule")) return "meeting";
  return "link";
}

export default function VCardIcon({ name, size = 18, className = "" }: { name: VCardIconName; size?: number; className?: string }) {
  const color = platformColors[name];
  const shared = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.8 };

  return (
    <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" style={color ? { color } : undefined}>
      {name === "phone" ? <path {...shared} d="M7 3h3l1.4 4-2 1.7a15 15 0 0 0 5.9 5.9l1.7-2 4 1.4v3c0 1.1-.9 2-2 2C10 19 5 14 5 5c0-1.1.9-2 2-2Z" /> : null}
      {name === "email" ? <><rect {...shared} x="3" y="5" width="18" height="14" rx="2" /><path {...shared} d="m4 7 8 6 8-6" /></> : null}
      {name === "website" ? <><circle {...shared} cx="12" cy="12" r="9" /><path {...shared} d="M3.5 12h17M12 3c2.2 2.4 3.2 5.4 3.2 9s-1 6.6-3.2 9c-2.2-2.4-3.2-5.4-3.2-9S9.8 5.4 12 3Z" /></> : null}
      {name === "location" ? <><path {...shared} d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle {...shared} cx="12" cy="10" r="2.5" /></> : null}
      {name === "telegram" ? <path fill="currentColor" d="m21.7 4.5-3.1 15c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6.1 12.8l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6l19-7.3c.9-.3 1.7.2 1.3 2.1Z" /> : null}
      {name === "whatsapp" ? <><path {...shared} d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.2-4A8.2 8.2 0 1 1 20.2 11.7Z" /><path {...shared} d="M9 8.3c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.5.8 1.2 1.4 2 1.9.3.2.5.2.7-.1l.8-.9c.2-.2.4-.3.7-.2l1.7.8c.3.1.4.3.4.6 0 .6-.3 1.3-.8 1.7-.5.5-1.2.7-2 .5-1.1-.3-2.4-.9-3.8-2.2-1.1-1-2.1-2.3-2.4-3.5-.2-.9 0-1.7.7-2.3Z" /></> : null}
      {name === "linkedin" ? <><rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" /><text x="6" y="17" fill="white" fontSize="11" fontWeight="700" fontFamily="Arial, sans-serif">in</text></> : null}
      {name === "x" ? <path {...shared} strokeWidth="2.2" d="M5 4h4l10 16h-4L5 4Zm14 0L5 20" /> : null}
      {name === "instagram" ? <><rect {...shared} x="3.5" y="3.5" width="17" height="17" rx="5" /><circle {...shared} cx="12" cy="12" r="4" /><circle cx="17.6" cy="6.7" r="1" fill="currentColor" /></> : null}
      {name === "youtube" ? <><rect x="2.5" y="5" width="19" height="14" rx="4" fill="currentColor" /><path d="m10 9 5 3-5 3V9Z" fill="white" /></> : null}
      {name === "tiktok" ? <path {...shared} strokeWidth="2.4" d="M14 4v10.2a3.7 3.7 0 1 1-3-3.6M14 4c.6 2.6 2.3 4.3 5 4.8" /> : null}
      {name === "meeting" ? <><rect {...shared} x="3" y="5" width="18" height="16" rx="2" /><path {...shared} d="M7 3v4m10-4v4M3 10h18" /><circle {...shared} cx="12" cy="15" r="2.5" /></> : null}
      {name === "certificate" ? <><path {...shared} d="M12 3 20 6v5c0 5-3.4 8.1-8 10-4.6-1.9-8-5-8-10V6l8-3Z" /><path {...shared} d="m8.5 12 2.2 2.2 4.8-5" /></> : null}
      {name === "link" ? <><path {...shared} d="M10 13.5 8.5 15a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0" /><path {...shared} d="m14 10.5 1.5-1.5a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" /><path {...shared} d="m9 15 6-6" /></> : null}
    </svg>
  );
}
