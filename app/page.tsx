import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="text-sm font-semibold tracking-tight">HookMaster</span>
          <nav className="flex items-center gap-6 text-sm text-[var(--muted)]">
            <a href="#hooks" className="transition-colors hover:text-foreground">
              Viral hooks
            </a>
            <Link
              href="/challenge"
              className="font-medium text-[var(--accent)] transition-colors hover:opacity-90"
            >
              Challenge
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-[var(--border)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-25"
            style={{
              backgroundImage: `
                radial-gradient(ellipse 80% 50% at 50% -20%, var(--accent), transparent),
                linear-gradient(to bottom, transparent 0%, var(--background) 100%)
              `,
            }}
          />
          <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
            <p className="mb-4 inline-flex rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs font-medium text-[var(--muted)] shadow-sm">
              For creators who ship short-form
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.1] lg:text-6xl">
              Stop the scroll. Master the hook.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl">
              Your video does not get a second chance at a first impression. HookMaster is practice
              for the opening beat—the line, beat, or frame that earns the next second.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/challenge"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-[var(--accent)] px-8 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-[var(--accent-hover)] dark:text-slate-950 dark:shadow-indigo-400/20"
              >
                Start challenge
              </Link>
              <a
                href="#hooks"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-8 text-sm font-medium transition hover:bg-foreground/[0.03] dark:hover:bg-white/[0.04]"
              >
                Why hooks matter
              </a>
            </div>
          </div>
        </section>

        <section id="hooks" className="scroll-mt-16 border-b border-[var(--border)] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                What is a viral hook?
              </h2>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                A hook is everything before the viewer consciously decides to stay. It is not the whole
                video—it is the pattern interrupt, the tension, or the promise that makes skipping feel
                costly. Viral hooks tend to reuse a small set of levers: curiosity, contrast, speed, and
                specificity.
              </p>
            </div>
            <ul className="mt-14 grid gap-6 sm:grid-cols-3">
              {[
                {
                  title: "Curiosity gap",
                  body: "Open a loop the brain wants to close—without clickbait that breaks trust.",
                },
                {
                  title: "Instant stakes",
                  body: "Show why this second matters. Movement, contrast, and clarity beat slow intros.",
                },
                {
                  title: "Specificity",
                  body: "Numbers, scenes, and plain language outperform vague hype every time.",
                },
              ].map((item) => (
                <li
                  key={item.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
                >
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] px-6 py-12 shadow-sm sm:px-12 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-12">
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Ready to drill the first second?
                </h2>
                <p className="mt-3 text-[var(--muted)] leading-relaxed">
                  Jump into a focused challenge and train how you open—not how you ramble.
                </p>
              </div>
              <div className="mt-8 shrink-0 lg:mt-0">
                <Link
                  href="/challenge"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--accent)] px-8 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] dark:text-slate-950 sm:w-auto"
                >
                  Start challenge
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-[var(--border)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--muted)] sm:flex-row sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} HookMaster</span>
          <span className="text-center sm:text-right">Built for short-form creators</span>
        </div>
      </footer>
    </div>
  );
}
