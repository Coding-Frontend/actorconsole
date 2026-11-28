"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_CHANGE_EVENT, getConsent } from "@/components/cookie-consent";
import { revokeBrowserPaymentAnalytics } from "@/lib/payment-analytics";
import { loadFirebase } from "@/lib/firebase-loader";

/**
 * Firebase (including firebase/auth) is loaded only after analytics consent, so
 * visitors who never opt in do not download it on every page.
 */
let firebaseRequested = false;

/** Collect one page view per navigation, including the page on which consent is granted. */
export function FirebaseAnalytics() {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    let active = true;

    async function recordPage() {
      if (getConsent() !== "all") return;
      firebaseRequested = true;
      const { getFirebaseAnalytics, logFirebasePageView } = await loadFirebase();
      const analytics = await getFirebaseAnalytics();
      if (
        !active ||
        !analytics ||
        getConsent() !== "all" ||
        lastPage.current === pathname
      )
        return;
      lastPage.current = pathname;
      await logFirebasePageView(pathname);
    }

    function consentChanged() {
      const enabled = getConsent() === "all";
      if (!enabled) {
        lastPage.current = null;
        void revokeBrowserPaymentAnalytics();
      }
      // Without an earlier opt-in Firebase never loaded, so there is nothing to disable.
      if (enabled || firebaseRequested) {
        firebaseRequested = true;
        void loadFirebase().then(({ setFirebaseAnalyticsCollectionEnabled }) =>
          setFirebaseAnalyticsCollectionEnabled(enabled),
        );
      }
      if (enabled) void recordPage();
    }

    function storageChanged(event: StorageEvent) {
      if (event.key === "actorconsole.cookie-consent" || event.key === null)
        consentChanged();
    }

    void recordPage();
    void revokeBrowserPaymentAnalytics();
    window.addEventListener(CONSENT_CHANGE_EVENT, consentChanged);
    window.addEventListener("storage", storageChanged);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, consentChanged);
      window.removeEventListener("storage", storageChanged);
    };
  }, [pathname]);

  return null;
}
