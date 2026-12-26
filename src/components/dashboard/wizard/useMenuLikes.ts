"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function publicShortCode(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/^\/r\/([^/]+)/);
  return match ? decodeURIComponent(match[1] ?? "") : "";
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
  const keysIdentity = itemKeys.join("\u0000");

  useEffect(() => {
    if (!enabled || !itemKeys.length) { setLikesLoaded(true); return; }
    const shortCode = publicShortCode();
    if (!shortCode) { setLikesLoaded(true); return; }
    let cancelled = false;
    setLikesLoaded(false);
    const uniqueKeys = [...new Set(itemKeys)];
    // ONE batch GET for the whole menu (repeated ?key= params; JSON-encoded
    // itemKeys are URL-encoded per value, so commas inside keys are safe).
    const params = new URLSearchParams({ shortCode });
    uniqueKeys.forEach((itemKey) => params.append("key", itemKey));
    void fetch(`/api/menu-likes?${params.toString()}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("like_failed");
        const body = await response.json() as { data?: { items?: Record<string, unknown> } };
        if (!body.data?.items || typeof body.data.items !== "object") throw new Error("like_failed");
        if (cancelled) return;
        const nextLiked: Record<string, boolean> = {};
        const nextCounts: Record<string, number> = {};
        for (const itemKey of uniqueKeys) {
          const parsed = parseLikePayload(body.data.items[itemKey]);
          // Missing/malformed entries are omitted (no fabricated 0): the key
          // stays unhydrated instead of overwriting the DB aggregate.
          if (!parsed) continue;
          confirmedRef.current[itemKey] = parsed;
          if (parsed.liked) nextLiked[itemKey] = true;
          nextCounts[itemKey] = parsed.count;
        }
        // Merge, never replace wholesale: a failed/partial refresh must not
        // wipe counts already hydrated from the DB.
        setLikedItems((current) => ({ ...current, ...nextLiked }));
        setLikeCounts((current) => ({ ...current, ...nextCounts }));
        setLikesLoaded(true);
      })
      .catch(() => {
        // 503/network error: keep previously hydrated counts untouched.
        // Only unblock toggling for keys already confirmed; unhydrated keys
        // stay disabled via the per-key confirmed check in toggleLike.
        if (!cancelled) setLikesLoaded(true);
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, keysIdentity]);

  const toggleLike = useCallback((itemKey: string) => {
    if (!enabled || !likesLoaded) return;
    const shortCode = publicShortCode();
    if (!shortCode) return;
    const previous = confirmedRef.current[itemKey];
    if (!previous) return; // not hydrated from GET yet; never guess a count
    const next = !previous.liked;
    setLikedItems((current) => ({ ...current, [itemKey]: next }));
    setLikeCounts((current) => ({ ...current, [itemKey]: Math.max(0, previous.count + (next ? 1 : -1)) }));
    void fetch("/api/menu-likes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shortCode, itemKey, liked: next }) }).then(async (response) => {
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
    });
  }, [enabled, likesLoaded]);

  return { likedItems, likeCounts, likesLoaded, toggleLike };
}
