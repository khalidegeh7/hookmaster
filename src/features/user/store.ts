import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const XP_PER_HOOK_SUBMIT = 10;
export const XP_PER_LEVEL = 100;
export const USER_STORAGE_KEY = "hookmaster-user";

export const BADGES = [
  { id: "first_hook", label: "First hook" },
  { id: "committed", label: "5 hooks" },
  { id: "prolific", label: "10 hooks" },
  { id: "on_fire", label: "3-day streak" },
  { id: "week_warrior", label: "7-day streak" },
  { id: "century_xp", label: "100 XP" },
  { id: "ace_hook", label: "Ace hook (85+)" },
] as const;

type BadgeId = (typeof BADGES)[number]["id"];

const KNOWN_BADGE_IDS = new Set<string>(BADGES.map((b) => b.id));

function calendarDay(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dayDiff(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const tFrom = Date.UTC(fy, fm - 1, fd);
  const tTo = Date.UTC(ty, tm - 1, td);
  return Math.round((tTo - tFrom) / 86400000);
}

type ProgressSnapshot = {
  xp: number;
  hooksWritten: number;
  currentStreak: number;
};

function qualifiesForBadge(id: BadgeId, next: ProgressSnapshot, score?: number): boolean {
  switch (id) {
    case "first_hook":
      return next.hooksWritten >= 1;
    case "committed":
      return next.hooksWritten >= 5;
    case "prolific":
      return next.hooksWritten >= 10;
    case "on_fire":
      return next.currentStreak >= 3;
    case "week_warrior":
      return next.currentStreak >= 7;
    case "century_xp":
      return next.xp >= 100;
    case "ace_hook":
      return score !== undefined && score >= 85;
    default:
      return false;
  }
}

export function levelProgress(xp: number): { level: number; percentInLevel: number } {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { level, percentInLevel: Math.round((into / XP_PER_LEVEL) * 1000) / 10 };
}

export type UserState = {
  xp: number;
  hooksWritten: number;
  currentStreak: number;
  lastHookDay: string | null;
  badgeIds: BadgeId[];
  recordSuccessfulHookSubmit: (opts?: { score?: number }) => void;
};

function sanitizeBadgeIds(raw: unknown): BadgeId[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((id): id is BadgeId => typeof id === "string" && KNOWN_BADGE_IDS.has(id));
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      xp: 0,
      hooksWritten: 0,
      currentStreak: 0,
      lastHookDay: null,
      badgeIds: [],

      recordSuccessfulHookSubmit: (opts) => {
        const score = opts?.score;
        const today = calendarDay();
        set((s) => {
          let nextStreak = s.currentStreak;
          if (s.lastHookDay === today) {
            nextStreak = s.currentStreak;
          } else if (s.lastHookDay === null) {
            nextStreak = 1;
          } else if (dayDiff(s.lastHookDay, today) === 1) {
            nextStreak = s.currentStreak + 1;
          } else {
            nextStreak = 1;
          }

          const next: ProgressSnapshot = {
            xp: s.xp + XP_PER_HOOK_SUBMIT,
            hooksWritten: s.hooksWritten + 1,
            currentStreak: nextStreak,
          };

          const newBadgeIds = BADGES.filter(
            (b) => qualifiesForBadge(b.id, next, score) && !s.badgeIds.includes(b.id),
          ).map((b) => b.id);

          return {
            ...next,
            lastHookDay: today,
            badgeIds: [...s.badgeIds, ...newBadgeIds],
          };
        });
      },
    }),
    {
      name: USER_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        xp: s.xp,
        hooksWritten: s.hooksWritten,
        currentStreak: s.currentStreak,
        lastHookDay: s.lastHookDay,
        badgeIds: s.badgeIds,
      }),
      skipHydration: true,
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== "object") return current;
        const p = persisted as Record<string, unknown>;
        return {
          ...current,
          xp: typeof p.xp === "number" && Number.isFinite(p.xp) ? Math.max(0, p.xp) : current.xp,
          hooksWritten:
            typeof p.hooksWritten === "number" && Number.isFinite(p.hooksWritten)
              ? Math.max(0, Math.floor(p.hooksWritten))
              : current.hooksWritten,
          currentStreak:
            typeof p.currentStreak === "number" && Number.isFinite(p.currentStreak)
              ? Math.max(0, Math.floor(p.currentStreak))
              : current.currentStreak,
          lastHookDay: typeof p.lastHookDay === "string" ? p.lastHookDay : current.lastHookDay,
          badgeIds: Array.isArray(p.badgeIds)
            ? sanitizeBadgeIds(p.badgeIds)
            : current.badgeIds,
        };
      },
    },
  ),
);
