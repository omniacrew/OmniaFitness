import { NextResponse } from "next/server";
import {
  normalizePhoneToE164,
  syncIntroLeadToKlaviyo,
} from "@/lib/klaviyo-book-intro";
import { splitDisplayName } from "@/lib/split-display-name";
import {
  AD_PARAMS,
  GOOGLE_ADS_INTEREST,
  GOOGLE_ADS_LIST_ID_DEFAULT,
  GOOGLE_ADS_SOURCE,
} from "@/lib/google-ads-lead";

const MAX_LEN = 200;
const PARAM_MAX = 500;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

/**
 * Lead form on the Google Ads landing page (/start). Same fields as the
 * homepage popup, but the profile goes to the "Google Ads Leads" list — not
 * Book Intro — so only the Google Ads auto-reply flow fires.
 */
export async function POST(request: Request) {
  const apiKey = process.env.KLAVIYO_PRIVATE_API_KEY;
  const listId =
    process.env.KLAVIYO_GOOGLE_ADS_LIST_ID || GOOGLE_ADS_LIST_ID_DEFAULT;

  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "Server is missing Klaviyo configuration." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, error: "Invalid payload." },
      { status: 400 },
    );
  }

  const { name, email, phone, adParams } = body as Record<string, unknown>;

  if (!isNonEmptyString(name) || name.trim().length > MAX_LEN) {
    return NextResponse.json(
      { ok: false, error: "Name is required." },
      { status: 400 },
    );
  }
  if (!isNonEmptyString(email) || email.length > MAX_LEN) {
    return NextResponse.json(
      { ok: false, error: "Email is required." },
      { status: 400 },
    );
  }
  const emailNorm = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!isNonEmptyString(phone)) {
    return NextResponse.json(
      { ok: false, error: "Phone number is required." },
      { status: 400 },
    );
  }
  const phoneE164 = normalizePhoneToE164(phone);
  if (!phoneE164) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please enter a valid phone number (include country code, e.g. +1 for US).",
      },
      { status: 400 },
    );
  }

  const nameTrim = name.trim();
  const { firstName, lastName } = splitDisplayName(nameTrim);

  const properties: Record<string, string> = {
    omnia_source: GOOGLE_ADS_SOURCE,
    omnia_interest: GOOGLE_ADS_INTEREST,
    omnia_full_name: nameTrim,
    omnia_ads_lead_at: new Date().toISOString(),
  };

  // Ad-click IDs and UTM tags, so each lead can be traced to its ad.
  if (adParams && typeof adParams === "object") {
    const raw = adParams as Record<string, unknown>;
    for (const key of AD_PARAMS) {
      const v = raw[key];
      if (isNonEmptyString(v) && v.length <= PARAM_MAX) {
        properties[`omnia_ads_${key}`] = v.trim();
      }
    }
  }

  const result = await syncIntroLeadToKlaviyo({
    apiKey,
    listId,
    email: emailNorm,
    firstName,
    lastName,
    phoneE164,
    properties,
    customSource: "Omnia website — Google Ads landing page",
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.message },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
