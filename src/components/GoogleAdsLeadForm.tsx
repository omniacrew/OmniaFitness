"use client";

import { useEffect, useRef, useState } from "react";
import Proximate from "@/components/variable-proximity/Proximate";
import FormConsentCheckbox from "@/components/modals/FormConsentCheckbox";
import {
  modalFieldClass,
  modalSubmitClass,
} from "@/components/modals/SplitFormModalShell";
import {
  AD_PARAMS,
  GOOGLE_ADS_ACCOUNT,
  type AdParam,
} from "@/lib/google-ads-lead";

type SubmitStatus = "idle" | "loading" | "success" | "error";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Conversion label from Google Ads → Goals → Conversions (the part after the "/"). */
const CONVERSION_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? "";

function readAdParams(): Partial<Record<AdParam, string>> {
  const out: Partial<Record<AdParam, string>> = {};
  try {
    const qs = new URLSearchParams(window.location.search);
    for (const key of AD_PARAMS) {
      const v = qs.get(key);
      if (v) out[key] = v;
    }
  } catch {
    /* ignore */
  }
  return out;
}

function reportConversion() {
  try {
    // GTM can listen for this event if the conversion is set up there instead.
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "google_ads_lead" });
    if (CONVERSION_LABEL && typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: `${GOOGLE_ADS_ACCOUNT}/${CONVERSION_LABEL}`,
      });
    }
  } catch {
    /* never block the lead on tracking */
  }
}

/** Same fields as the homepage popup: name, email, phone, consent. */
export default function GoogleAdsLeadForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState("");
  const adParams = useRef<Partial<Record<AdParam, string>>>({});

  // Capture the ad-click params on landing, before anything rewrites the URL.
  useEffect(() => {
    adParams.current = readAdParams();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    setSubmitStatus("loading");
    setSubmitError("");

    try {
      const res = await fetch("/api/google-ads-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          adParams: adParams.current,
        }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        setSubmitStatus("error");
        setSubmitError(payload.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSubmitStatus("success");
      reportConversion();
    } catch {
      setSubmitStatus("error");
      setSubmitError("Network error. Check your connection and try again.");
    }
  };

  if (submitStatus === "success") {
    return (
      <div className="flex flex-col gap-4" role="status">
        <h2 className="font-mono text-xl font-normal text-black md:text-2xl">
          <Proximate>got it. talk soon.</Proximate>
        </h2>
        <p className="font-mono text-sm leading-relaxed text-black/75 md:text-base">
          One of our coaches will reach out within the next few hours to walk
          you through membership options.
        </p>
      </div>
    );
  }

  const disabled = submitStatus === "loading";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        type="text"
        name="name"
        placeholder="your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoComplete="name"
        disabled={disabled}
        className={modalFieldClass}
      />
      <input
        type="email"
        name="email"
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
        disabled={disabled}
        className={modalFieldClass}
      />
      <input
        type="tel"
        name="phone"
        placeholder="phone (+1…)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        autoComplete="tel"
        disabled={disabled}
        className={modalFieldClass}
      />

      <FormConsentCheckbox
        id="google-ads-consent"
        checked={consent}
        onChange={setConsent}
        disabled={disabled}
        includeSms
      />

      {submitStatus === "error" && submitError ? (
        <p className="font-mono text-sm text-red-600" role="alert">
          {submitError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={disabled || !consent}
        className={modalSubmitClass}
      >
        {submitStatus === "loading" ? "sending…" : "i'm interested"}
      </button>
    </form>
  );
}
