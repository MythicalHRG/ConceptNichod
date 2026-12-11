"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";

const CONSENT_KEY = "cn_ads_consent_v1";
type Consent = "unknown" | "accepted" | "rejected";

export function AdSenseConsent() {
  const pathname = usePathname();
  const { user, isAuthReady } = useAuth();
  const [consent, setConsent] = useState<Consent>("unknown");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (saved === "accepted" || saved === "rejected") setConsent(saved);
    } catch {
      setConsent("rejected");
    }
  }, []);

  const restrictedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.includes("/exam") ||
    pathname.includes("/practice");
  const adsAllowed = isAuthReady && !user && !restrictedRoute;

  const chooseConsent = (choice: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // If consent cannot be persisted, optional ads remain disabled.
      setConsent("rejected");
      return;
    }
    setConsent(choice);
  };

  if (!adsAllowed) return null;

  return (
    <>
      {consent === "accepted" && (
        <Script
          id="google-adsense"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4590877037311160"
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
      )}
      {consent === "unknown" && (
        <aside
          aria-label="Advertising consent"
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto flex max-w-3xl flex-col gap-3 rounded-xl border border-border bg-card/95 p-4 text-card-foreground shadow-xl backdrop-blur"
        >
          <div>
            <p className="text-sm font-semibold">Optional advertising</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Ads are optional and are shown only on public pages after an explicit choice. Accept only if you are 18 or older. Ads are not loaded for signed-in users or dashboard, exam, practice, and admin routes. See the <a href="/privacy" className="underline">Privacy Policy</a>.
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => chooseConsent("rejected")}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
            >
              Reject optional ads
            </button>
            <button
              type="button"
              onClick={() => chooseConsent("accepted")}
              className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Accept (18+)
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
