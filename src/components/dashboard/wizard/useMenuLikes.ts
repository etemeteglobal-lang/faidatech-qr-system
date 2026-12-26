"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function publicShortCode(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/^\/r\/([^/]+)/);
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

// Persistent per-device identity (no login): survives cookie blocking /
// private-mode cookie rejection that otherwise mints a new visitor token on
// every request, silently breaking toggles and inflating counts. The server
// stores it as `dev:<key>` under the existing unique constraint.
const DEVICE_KEY_STORAGE = "faidatech_menu_device_key";
function deviceKey(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY_STORAGE);
    if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) return existing;
    const fresh = (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`).replace(/[^a-zA-Z0-9_-]/g, "");
    window.localStorage.setItem(DEVICE_KEY_STORAGE, fresh);
    return fresh;
  } catch {
    return "";
  }
}

type LikePayload = { count: number; liked: boolean };

function parseLikePayload(value: unknown): LikePayload | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { count?: unknown; liked?: unknown };
  if (typeof candidate.count !== "number" || !Number.isFinite(candidate.count) || candidate.count < 0) return null;
  return { count: candidate.count, liked: candidate.liked === true };
}

export function useMenuLikes(itemKeys: string[], enabled: boolean) {
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likesLoaded, setLikesLoaded] = useState(!enabled);
  // Latest server-confirmed state per key. Optimistic updates diverge from
  // this on purpose; a failed POST must restore exactly this, not invert.
  const confirmedRef = useRef<Record<string, LikePayload>>({});
  const pendingRef = useRef<Set<string>>(new Set());
  const keysIdentity = itemKeys.join("\u0000");

  useEffect(() => {
    if (!enabled || !itemKeys.length) { setLikesLoaded(true); return; }
    const shortCode = publicShortCode();
    if (!shortCode) { setLikesLoaded(true); return; }
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    setLikesLoaded(false);
    const uniqueKeys = [...new Set(itemKeys.map((key) => key.trim()).filter((key) => key.length >= 1 && key.length <= 512))];

    const hydrate = (attempt: number): void => {
      // ONE batch GET for the whole menu (repeated ?key= params; JSON-encoded
      // itemKeys are URL-encoded per value, so commas inside keys are safe).
      const params = new URLSearchParams({ shortCode });
      uniqueKeys.forEach((itemKey) => params.append("key", itemKey));
      const key = deviceKey();
      if (key) params.set("deviceKey", key);
      void fetch(`/api/menu-likes?${params.toString()}`, { cache: "no-store", credentials: "same-origin" })
        .then(async (response) => {
          if (!response.ok) throw new Error("like_failed");
          const body = await response.json() as { data?: { items?: Record<string, unknown> } };
          if (!body.data?.items || typeof body.data.items !== "object") throw new Error("like_failed");
          if (cancelled) return;
          const nextLiked: Record<string, boolean> = {};
          const nextCounts: Record<string, number> = {};
          let hydrated = 0;
          for (const itemKey of uniqueKeys) {
            const parsed = parseLikePayload(body.data.items[itemKey]);
            // Missing/malformed entries are omitted (no fabricated 0): the key
            // stays unhydrated instead of overwriting the DB aggregate.
            if (!parsed) continue;
            hydrated += 1;
            confirmedRef.current[itemKey] = parsed;
            if (parsed.liked) nextLiked[itemKey] = true;
            nextCounts[itemKey] = parsed.count;
          }
          // Merge, never replace wholesale: a failed/partial refresh must not
          // wipe counts already hydrated from the DB.
          setLikedItems((current) => ({ ...current, ...nextLiked }));
          setLikeCounts((current) => ({ ...current, ...nextCounts }));
          setLikesLoaded(true);
          // Partial hydration (e.g. one malformed key) must not leave that
          // card permanently disabled — retry the missing keys once.
          if (hydrated < uniqueKeys.length && attempt === 0) retryTimer = setTimeout(() => { if (!cancelled) hydrate(1); }, 800);
        })
        .catch(() => {
          if (cancelled) return;
          // 400 (validation): never permanently lock buttons — surface the
          // valid subset on retry and unblock toggling for hydrated keys.
          setLikesLoaded(true);
          // 503/network error: keep previously hydrated counts untouched and
          // retry once shortly; unhydrated keys stay disabled meanwhile
          // (per-key confirmed check in toggleLike) instead of guessing.
          if (attempt === 0) retryTimer = setTimeout(() => { if (!cancelled) hydrate(1); }, 1200);
          setLikesLoaded(true);
        });
    };
    hydrate(0);
    return () => { cancelled = true; if (retryTimer) clearTimeout(retryTimer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, keysIdentity]);

  const toggleLike = useCallback((itemKey: string) => {
    if (!enabled || !likesLoaded) return;
    if (pendingRef.current.has(itemKey)) return; // ignore rapid double-clicks mid-POST
    const shortCode = publicShortCode();
    if (!shortCode) return;
    const previous = confirmedRef.current[itemKey];
    if (!previous) return; // not hydrated from GET yet; never guess a count
    // Toggle/unlike: one recorded like per device. liked=true upserts this
    // device's single row (idempotent); liked=false removes only it.
    const next = !previous.liked;
    pendingRef.current.add(itemKey);
    setLikedItems((current) => ({ ...current, [itemKey]: next }));
    setLikeCounts((current) => ({ ...current, [itemKey]: Math.max(0, previous.count + (next ? 1 : -1)) }));
    const key = deviceKey();
    void fetch("/api/menu-likes", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shortCode, itemKey, liked: next, ...(key ? { deviceKey: key } : {}) }) }).then(async (response) => {
      if (!response.ok) throw new Error("like_failed");
      const body = await response.json() as { data?: { count?: unknown; liked?: unknown } };
      const confirmed = parseLikePayload(body.data);
      if (!confirmed) throw new Error("like_failed");
      confirmedRef.current[itemKey] = confirmed;
      setLikedItems((current) => ({ ...current, [itemKey]: confirmed.liked }));
      setLikeCounts((current) => ({ ...current, [itemKey]: confirmed.count }));
    }).catch(() => {
      // Roll back to the exact last server-confirmed aggregate/liked state.
      confirmedRef.current[itemKey] = previous;
      setLikedItems((current) => ({ ...current, [itemKey]: previous.liked }));
      setLikeCounts((current) => ({ ...current, [itemKey]: previous.count }));
    }).finally(() => { pendingRef.current.delete(itemKey); });
  }, [enabled, likesLoaded]);

  return { likedItems, likeCounts, likesLoaded, toggleLike };
}
