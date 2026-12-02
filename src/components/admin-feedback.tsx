"use client";

export default function AdminFeedback({
  error,
  success,
  warning,
}: {
  error?: string;
  success?: string;
  warning?: string;
}) {
  if (!error && !success && !warning) return null;

  return (
    <div
      role={error || warning ? "alert" : "status"}
      aria-live={error || warning ? "assertive" : "polite"}
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl ${
        error
          ? "border-red-200 bg-red-50 text-red-900"
          : warning
            ? "border-amber-200 bg-amber-50 text-amber-950"
          : "border-green-200 bg-green-50 text-green-900"
      }`}
    >
      {error ?? warning ?? success}
    </div>
  );
}
