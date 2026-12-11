"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function DatabaseRetry() {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt >= 3) return;
    const delay = 3000 * 2 ** attempt;
    const timer = setTimeout(() => {
      setAttempt((current) => current + 1);
      router.refresh();
    }, delay);
    return () => clearTimeout(timer);
  }, [attempt, router]);

  return (
    <div className="flex flex-col items-center gap-3" aria-live="polite">
      <p className="text-muted-foreground text-center max-w-md">
        {attempt < 3
          ? `Checking the database again automatically (attempt ${attempt + 1} of 3).`
          : "Automatic retries are complete. You can retry manually."}
      </p>
      <button
        type="button"
        onClick={() => {
          setAttempt(0);
          router.refresh();
        }}
        className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
      >
        Retry now
      </button>
    </div>
  );
}
