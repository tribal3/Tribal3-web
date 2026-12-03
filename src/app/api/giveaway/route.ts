import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { validateGiveawaySubmission } from "@/lib/giveaway";
import { saveGiveawayRegistration } from "@/lib/sheets";
import { sendGiveawayConfirmationEmail } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_BODY_BYTES = 12000;
const rateLimitBuckets = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function pruneRateLimitBuckets(now: number) {
  if (rateLimitBuckets.size < 1000) return;
  for (const [key, timestamps] of rateLimitBuckets) {
    if (timestamps.every((timestamp) => now - timestamp >= RATE_LIMIT_WINDOW_MS)) {
      rateLimitBuckets.delete(key);
    }
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  pruneRateLimitBuckets(now);
  const recent = (rateLimitBuckets.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateLimitBuckets.set(ip, recent);
  return false;
}

function isGiveawayOpen(): boolean {
  return process.env.GIVEAWAY_REGISTRATION_ENABLED !== "false";
}

export async function POST(req: NextRequest) {
  if (!isGiveawayOpen()) {
    return NextResponse.json(
      { error: "Giveaway registration is currently closed. Please check back later." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const honeypot = typeof body.companyWebsite === "string" ? body.companyWebsite.trim() : "";
    if (honeypot) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const validation = validateGiveawaySubmission(body);
    if (!validation.ok) {
      return NextResponse.json(
        {
          error: "Please check the highlighted fields and try again.",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const registrationId = `T3-NY-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    const result = await saveGiveawayRegistration({
      ...validation.data,
      registrationId,
      submittedAt,
    });

    if (result.duplicate) {
      return NextResponse.json(
        {
          error:
            "It looks like this email address or WhatsApp number is already registered for the giveaway.",
        },
        { status: 409 }
      );
    }

    try {
      await sendGiveawayConfirmationEmail({
        to: validation.data.email,
        fullName: validation.data.fullName,
        businessName: validation.data.businessName,
        registrationId,
      });
    } catch (emailError) {
      console.error("Giveaway confirmation email failed:", emailError);
    }

    return NextResponse.json({ ok: true, registrationId });
  } catch (error) {
    console.error("Giveaway registration error:", error);
    const message =
      error instanceof Error && error.message.includes("Google Sheets is not configured")
        ? "Registration is temporarily unavailable. Please try again later."
        : "Something went wrong while saving your registration. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
