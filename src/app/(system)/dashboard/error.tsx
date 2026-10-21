"use client";

export default function DashboardError({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <div className="max-w-2xl p-8" role="alert">
      <h1 className="text-2xl font-semibold text-white">Unable to load this page</h1>
      <p className="mt-4 text-sm leading-6 text-white/60">
        The dashboard could not load its data. Please wait a few minutes and try again.
      </p>
      <button type="button" onClick={unstable_retry} className="mt-6 rounded-lg bg-[#3ABF8A] px-5 py-2 text-sm text-white">
        Try again
      </button>
    </div>
  );
}
