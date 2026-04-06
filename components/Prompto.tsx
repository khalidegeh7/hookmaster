"use client";

export type PromptoMood = "idle" | "speaking" | "celebration";

type PromptoProps = {
  mood: PromptoMood;
  className?: string;
};

/** Lightweight mascot with CSS-driven idle / speaking / celebration motion. */
export function Prompto({ mood, className = "" }: PromptoProps) {
  return (
    <div
      className={`prompto-wrap prompto-mood-${mood} ${className}`}
      role="img"
      aria-label={
        mood === "celebration"
          ? "Prompto celebrating"
          : mood === "speaking"
            ? "Prompto thinking"
            : "Prompto idle"
      }
    >
      <div className="prompto-body">
        <div className="prompto-face">
          <span className="prompto-eye prompto-eye-l" />
          <span className="prompto-eye prompto-eye-r" />
          <span className="prompto-mouth" />
        </div>
      </div>
      <p className="prompto-caption text-xs font-medium text-[var(--muted)]">Prompto</p>
    </div>
  );
}
