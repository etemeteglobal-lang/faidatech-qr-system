"use client";

import { useCallback, useEffect, useState } from "react";

function publicShortCode(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/^\/r\/([^/]+)/);
  return match ? decodeURIComponent(match[1] ?? "") : "";
}

export function useMenuLikes(itemKeys: string[], enabled: boolean) {
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likesLoaded, setLikesLoaded] = useState(!enabled);
  useEffect(() => {
    if (!enabled || !itemKeys.length) { setLikesLoaded(true); return; }
    const shortCode = publicShortCode();
    if (!shortCode) { setLikesLoaded(true); return; }
    let cancelled = false;
    setLikesLoaded(false);
    void Promise.all(itemKeys.map(async (itemKey) => {
      const response = await fetch(`/api/menu-likes?shortCode=${encodeURIComponent(shortCode)}&itemKey=${encodeURIComponent(itemKey)}`, { cache: "no-store" });
      if (!response.ok) return [itemKey, { count: 0, liked: false }] as const;
      const body = await response.json() as { data?: { count?: number; liked?: boolean } };
      return [itemKey, { count: Number(body.data?.count ?? 0), liked: body.data?.liked === true }] as const;
    })).then((rows) => {
      if (cancelled) return;
      const nextLiked: Record<string, boolean> = {};
      const nextCounts: Record<string, number> = {};
      rows.forEach(([key, value]) => { if (value.liked) nextLiked[key] = true; nextCounts[key] = value.count; });
      setLikedItems(nextLiked); setLikeCounts(nextCounts); setLikesLoaded(true);
    }).catch(() => { if (!cancelled) setLikesLoaded(true); });
    return () => { cancelled = true; };
  }, [enabled, itemKeys.join("\u0000")]);

  const toggleLike = useCallback((itemKey: string) => {
    if (!enabled || !likesLoaded) return;
    const next = !likedItems[itemKey];
    setLikedItems((current) => ({ ...current, [itemKey]: next }));
    setLikeCounts((current) => ({ ...current, [itemKey]: Math.max(0, (current[itemKey] ?? 0) + (next ? 1 : -1)) }));
    const shortCode = publicShortCode();
    if (!shortCode) return;
    void fetch("/api/menu-likes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shortCode, itemKey, liked: next }) }).then(async (response) => {
      if (!response.ok) throw new Error("like_failed");
      const body = await response.json() as { data?: { count?: number; liked?: boolean } };
      setLikedItems((current) => ({ ...current, [itemKey]: body.data?.liked === true }));
      setLikeCounts((current) => ({ ...current, [itemKey]: Number(body.data?.count ?? 0) }));
    }).catch(() => {
      setLikedItems((current) => ({ ...current, [itemKey]: !next }));
      setLikeCounts((current) => ({ ...current, [itemKey]: Math.max(0, (current[itemKey] ?? 0) + (next ? -1 : 1)) }));
    });
  }, [enabled, likedItems, likesLoaded]);

  return { likedItems, likeCounts, likesLoaded, toggleLike };
}
