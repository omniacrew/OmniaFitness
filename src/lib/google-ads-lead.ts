/**
 * Google Ads landing page (/start) — settings shared by the page, the form
 * and /api/google-ads-lead.
 *
 * Ad leads go to their OWN Klaviyo list ("Google Ads Leads"), never Book
 * Intro, so the six Book Intro auto-reply flows can't fire on them. The
 * "Auto-Reply: Google Ads Lead" flow triggers on this list.
 */

/** Klaviyo list "Google Ads Leads". Override with KLAVIYO_GOOGLE_ADS_LIST_ID. */
export const GOOGLE_ADS_LIST_ID_DEFAULT = "Vjk2dU";

export const GOOGLE_ADS_SOURCE = "google-ads";

/** Set as omnia_interest so the Slack alert and dashboard show what they asked about. */
export const GOOGLE_ADS_INTEREST = "Membership";

/** Google Ads account tag already loaded site-wide in app/layout.tsx. */
export const GOOGLE_ADS_ACCOUNT = "AW-18229379592";

/** Ad-click parameters copied from the landing URL onto the Klaviyo profile. */
export const AD_PARAMS = [
  "gclid",
  "gbraid",
  "wbraid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type AdParam = (typeof AD_PARAMS)[number];
