"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function DatabaseUnavailable() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="max-w-2xl p-8" role="status">
      <h1 className="text-2xl font-semibold text-white">Dashboard temporarily unavailable</h1>
      <p className="mt-4 text-sm leading-6 text-white/60">
        We could not connect to the database. Your saved content has not been changed.
        Please wait a few minutes before trying again. If this continues, contact your hosting provider to check the database connection limit.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
        className="mt-6 rounded-lg bg-[#3ABF8A] px-5 py-2 text-sm text-white disabled:opacity-50"
      >
        {pending ? "Connecting..." : "Try again"}
      </button>
    </div>
  );
}
