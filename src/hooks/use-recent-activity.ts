import { useCallback, useEffect, useState } from "react";

export type RecentVisitItem = {
  path: string;
  title: string;
  category: string;
  visitedAt: string;
};

const STORAGE_KEY = "coder-bhaiya-recent-activity";
const MAX_ITEMS = 6;

function readRecentVisits(): RecentVisitItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentVisitItem =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as RecentVisitItem).path === "string" &&
          typeof (item as RecentVisitItem).title === "string" &&
          typeof (item as RecentVisitItem).category === "string" &&
          typeof (item as RecentVisitItem).visitedAt === "string",
      )
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function recordRecentVisit(item: Omit<RecentVisitItem, "visitedAt">): void {
  if (typeof window === "undefined") return;
  if (!item.path.startsWith("/")) return;
  try {
    const current = readRecentVisits().filter((entry) => entry.path !== item.path);
    const next: RecentVisitItem[] = [
      { ...item, visitedAt: new Date().toISOString() },
      ...current,
    ].slice(0, MAX_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* Browser storage is optional. */
  }
}

export function useTrackRecentVisit(path: string, title: string, category: string) {
  useEffect(() => {
    recordRecentVisit({ path, title, category });
  }, [path, title, category]);
}

export function useRecentActivity() {
  const [items, setItems] = useState<RecentVisitItem[]>([]);

  const refresh = useCallback(() => {
    setItems(readRecentVisits());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Storage is optional. */
    }
    setItems([]);
  }, []);

  return { items, refresh, clear };
}

export function formatRelativeTime(isoDate: string): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return "Recently";
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ts).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
