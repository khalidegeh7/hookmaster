"use client";

import { Prompto, type PromptoMood } from "@/components/Prompto";
import {
  BADGES,
  levelProgress,
  useUserStore,
  XP_PER_LEVEL,
} from "@/src/features/user/store";
import { humanScoreHeadline, humanScoreSubline } from "@/src/lib/feedback-copy";
import { parseJsonResponse } from "@/src/lib/safe-json";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const MAX_HOOK_LENGTH = 8000;

type ScoreResult = {
  score: number;
  feedback: string;
};

type ErrorPayload = {
  error?: string;
  code?: string;
};

function promptoMood(loading: boolean, result: ScoreResult | null): PromptoMood {
  if (loading) return "speaking";
  if (result) return "celebration";
  return "idle";
}

export function HookChallenge() {
  const xp = useUserStore((s) => s.xp);
  const hooksWritten = useUserStore((s) => s.hooksWritten);
  const currentStreak = useUserStore((s) => s.currentStreak);
  const badgeIds = useUserStore((s) => s.badgeIds);
  const recordSuccessfulHookSubmit = useUserStore((s) => s.recordSuccessfulHookSubmit);

  const { level, percentInLevel } = useMemo(() => levelProgress(xp), [xp]);

  const [hook, setHook] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [storeHydrated, setStoreHydrated] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const fetchAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const api = useUserStore.persist;
    if (!api) return;
    const unsubFinish = api.onFinishHydration(() => setStoreHydrated(true));
    if (api.hasHydrated()) setStoreHydrated(true);
    void api.rehydrate();
    return unsubFinish;
  }, []);

  const submit = useCallback(async () => {
    const trimmed = hook.trim();
    if (!trimmed) {
      setError("Write your opening line first — even one strong sentence is enough to score.");
      setErrorCode(null);
      return;
    }
    if (trimmed.length > MAX_HOOK_LENGTH) {
      setError(
        `Shorten your hook to ${MAX_HOOK_LENGTH} characters or fewer (yours is ${trimmed.length}).`,
      );
      setErrorCode("CLIENT_TOO_LONG");
      return;
    }

    setError(null);
    setErrorCode(null);
    setResult(null);
    setLiveMessage("");
    fetchAbortRef.current?.abort();
    const ac = new AbortController();
    fetchAbortRef.current = ac;
    setLoading(true);

    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hook: trimmed }),
        signal: ac.signal,
      });

      const data = await parseJsonResponse<ScoreResult & ErrorPayload>(res);

      if (data === null) {
        setError(
          "We couldn’t read the server response. Check your connection and try again.",
        );
        setErrorCode("PARSE");
        setLiveMessage("Received an unreadable response.");
        return;
      }

      if (!res.ok) {
        const msg =
          typeof data.error === "string" && data.error.trim()
            ? data.error
            : "Something went wrong scoring your hook.";
        setError(msg);
        setErrorCode(typeof data.code === "string" ? data.code : null);
        setLiveMessage(msg);
        return;
      }

      if (
        typeof data.score !== "number" ||
        !Number.isFinite(data.score) ||
        typeof data.feedback !== "string"
      ) {
        setError(
          "The score we got back didn’t look right. Tap Try again — we’ll ask the AI once more.",
        );
        setErrorCode("SHAPE");
        setLiveMessage("The response didn’t include a valid score.");
        return;
      }

      const normalized: ScoreResult = {
        score: Math.round(Math.max(0, Math.min(100, data.score))),
        feedback: data.feedback.trim(),
      };

      if (!normalized.feedback) {
        setError(
          "We got a score without feedback text. Tap Try again to regenerate a full response.",
        );
        setErrorCode("EMPTY_FEEDBACK");
        setLiveMessage("Missing coach feedback in the response.");
        return;
      }

      setResult(normalized);
      recordSuccessfulHookSubmit({ score: normalized.score });
      setLiveMessage(`Scored ${normalized.score} out of 100. ${humanScoreHeadline(normalized.score)}`);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(
        "Network hiccup — we didn’t reach the server. Try again when you’re back online.",
      );
      setErrorCode("NETWORK");
      setLiveMessage("Could not reach the server.");
    } finally {
      if (fetchAbortRef.current === ac) fetchAbortRef.current = null;
      setLoading(false);
    }
  }, [hook, recordSuccessfulHookSubmit]);

  const mood = promptoMood(loading, result);

  const earnedBadges = useMemo(
    () => BADGES.filter((b) => badgeIds.includes(b.id)),
    [badgeIds],
  );

  return (
    <div className="mx-auto w-full max-w-2xl text-left">
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </p>
      <div className="mb-8 flex flex-col items-center gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <Prompto mood={mood} className="shrink-0 sm:order-2" />
        <div className="w-full min-w-0 space-y-4 sm:order-1 sm:flex-1">
          {!storeHydrated ? (
            <div
              className="h-24 animate-pulse rounded-2xl bg-[var(--border)]/50"
              aria-hidden
            />
          ) : null}
          <div className={!storeHydrated ? "hidden" : undefined}>
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--muted)]">
                  <span>
                    Level <strong className="text-foreground">{level}</strong>
                    <span className="mx-1.5 opacity-50" aria-hidden>
                      ·
                    </span>
                    <span>
                      {xp} XP
                      <span className="font-normal"> / {XP_PER_LEVEL} to next level</span>
                    </span>
                  </span>
                  <span className="tabular-nums">{percentInLevel}%</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-[var(--border)]"
                  role="progressbar"
                  aria-valuenow={Math.round(percentInLevel)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progress toward next level"
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500 ease-out"
                    style={{ width: `${percentInLevel}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm shadow-sm">
                <span className="text-[var(--muted)]">
                  Hooks:{" "}
                  <strong className="font-semibold tabular-nums text-foreground">{hooksWritten}</strong>
                </span>
                <span className="text-[var(--border)]" aria-hidden>
                  ·
                </span>
                <span className="text-[var(--muted)]">
                  Streak:{" "}
                  <strong className="font-semibold tabular-nums text-foreground">{currentStreak}</strong>{" "}
                  <span className="font-normal">{currentStreak === 1 ? "day" : "days"}</span>
                </span>
              </div>

              {earnedBadges.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    Badges
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {earnedBadges.map((b) => (
                      <li
                        key={b.id}
                        className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs font-medium text-foreground shadow-sm"
                      >
                        {b.label}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <label htmlFor="hook-input" className="mb-2 block text-sm font-medium text-foreground">
        Your hook
      </label>
      <textarea
        id="hook-input"
        value={hook}
        onChange={(e) => setHook(e.target.value)}
        placeholder="First line, cold open, or opening beat…"
        rows={4}
        disabled={loading}
        maxLength={MAX_HOOK_LENGTH}
        className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-foreground shadow-sm outline-none ring-[var(--accent)]/30 placeholder:text-[var(--muted)] focus:border-[var(--accent)]/40 focus:ring-2 disabled:opacity-60"
      />
      <p className="mt-1 text-xs text-[var(--muted)]">
        {hook.length > MAX_HOOK_LENGTH ? (
          <span className="text-amber-700 dark:text-amber-300">
            {hook.length} / {MAX_HOOK_LENGTH} — shorten before submitting
          </span>
        ) : (
          <span>{hook.length} characters</span>
        )}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={loading}
          className="btn-press inline-flex h-11 items-center justify-center rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white shadow-md shadow-indigo-500/15 hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-950"
        >
          {loading ? "Scoring…" : "Submit Hook"}
        </button>
        {(errorCode === "AI_FAILED" ||
          errorCode === "PARSE" ||
          errorCode === "SHAPE" ||
          errorCode === "EMPTY_FEEDBACK" ||
          errorCode === "NETWORK") &&
        error ? (
          <button
            type="button"
            onClick={submit}
            disabled={loading}
            className="btn-press inline-flex h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-medium transition-colors hover:bg-foreground/[0.04] disabled:opacity-50 dark:hover:bg-white/[0.06]"
          >
            Try again
          </button>
        ) : null}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-8 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition-opacity duration-300 ease-out">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h3 className="text-sm font-semibold text-foreground">Your score</h3>
            <p className="text-4xl font-semibold tabular-nums text-[var(--accent)]">{result.score}</p>
          </div>
          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-medium text-foreground">{humanScoreHeadline(result.score)}</p>
            <p className="text-[var(--muted)]">{humanScoreSubline(result.score)}</p>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                Coach note
              </p>
              <p className="mt-1.5 text-foreground">{result.feedback}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
