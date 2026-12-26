"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function publicShortCode(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/^\/r\/([^/]+)/);
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

type LikePayload = { count: number; liked: boolean };

async function fetchLikeCount(shortCode: string, itemKey: string): Promise<LikePayload> {
  const response = await fetch(`/api/menu-likes?shortCode=${encodeURIComponent(shortCode)}&itemKey=${encodeURIComponent(itemKey)}`, { cache: "no-store" });
  if (!response.ok) throw new Error("like_failed");
  const body = await response.json() as { data?: { count?: unknown; liked?: unknown } };
  const count = body.data?.count;
  if (typeof count !== "number" || !Number.isFinite(count) || count < 0) throw new Error("like_failed");
  return { count, liked: body.data?.liked === true };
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
    void Promise.allSettled(uniqueKeys.map(async (itemKey) => [itemKey, await fetchLikeCount(shortCode, itemKey)] as const))
      .then((results) => {
        if (cancelled) return;
        const nextLiked: Record<string, boolean> = {};
        const nextCounts: Record<string, number> = {};
        results.forEach((result) => {
          // Failed/malformed GETs are omitted (no fabricated 0): the key
          // stays unhydrated until a successful refresh, instead of
          // overwriting the shared DB aggregate with a per-device 0.
          if (result.status !== "fulfilled") return;
          const [key, value] = result.value;
          confirmedRef.current[key] = value;
          if (value.liked) nextLiked[key] = true;
          nextCounts[key] = value.count;
        });
        setLikedItems(nextLiked); setLikeCounts(nextCounts); setLikesLoaded(true);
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
      const count = body.data?.count;
      if (typeof count !== "number" || !Number.isFinite(count) || count < 0) throw new Error("like_failed");
      const confirmed: LikePayload = { count, liked: body.data?.liked === true };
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
