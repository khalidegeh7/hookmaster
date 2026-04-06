import Link from "next/link";
import { HookChallenge } from "@/components/HookChallenge";

export default function ChallengePage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight transition-opacity hover:opacity-80"
          >
            HookMaster
          </Link>
        </div>
      </header>
      <main className="flex flex-1 flex-col px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-10 text-center sm:mb-12">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Challenge</h1>
            <p className="mx-auto mt-3 max-w-lg text-[var(--muted)] leading-relaxed">
              Paste a hook and get an AI score (0–100) plus short feedback.
            </p>
          </div>
          <HookChallenge />
          <p className="mx-auto mt-12 max-w-2xl text-center">
            <Link href="/" className="text-sm font-medium text-[var(--accent)] hover:underline">
              ← Back to home
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
