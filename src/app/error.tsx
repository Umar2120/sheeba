"use client";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5 py-12">
      <section className="max-w-lg rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-2xl font-bold text-primary">We couldn&apos;t load the page</h1>
        <p className="mt-3 text-sm leading-6 text-text-medium">
          Please try again in a moment. The menu and contact details are temporarily unavailable.
        </p>
        <button type="button" onClick={reset} className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">
          Try again
        </button>
      </section>
    </main>
  );
}
