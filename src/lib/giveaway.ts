export const GIVEAWAY_CATEGORIES = [
  "E-commerce / Online Store",
  "Restaurant / Food",
  "Beauty / Salon / Spa",
  "Health & Fitness",
  "Real Estate",
  "Education / Coaching",
  "Technology / Software",
  "Creative / Design / Media",
  "Consulting / Professional Services",
  "Retail / Local Shop",
  "Construction / Home Services",
  "Travel / Hospitality",
  "Other",
] as const;

export type GiveawayCategory = (typeof GIVEAWAY_CATEGORIES)[number];

export interface GiveawaySubmission {
  fullName: string;
  businessName: string;
  email: string;
  whatsapp: string;
  category: string;
  location: string;
  hasWebsite: string;
  websiteUrl: string;
  description: string;
  consent: boolean;
}

export type GiveawayField = keyof GiveawaySubmission;
export type GiveawayErrors = Partial<Record<GiveawayField | "form", string>>;

export const GIVEAWAY_FIELD_LIMITS = {
  fullName: 120,
  businessName: 160,
  email: 254,
  whatsapp: 30,
  location: 160,
  websiteUrl: 300,
  description: 1000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s().-]+$/;
const LINK_PATTERN = /^(https?:\/\/|www\.)[^\s]+$|^@[A-Za-z0-9._-]{2,}$|^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(\/[^\s]*)?$/;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

export function validateGiveawaySubmission(
  input: unknown
): { ok: true; data: GiveawaySubmission } | { ok: false; errors: GiveawayErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const fullName = asString(raw.fullName);
  const businessName = asString(raw.businessName);
  const email = normalizeEmail(asString(raw.email));
  const whatsapp = asString(raw.whatsapp);
  const category = asString(raw.category);
  const location = asString(raw.location);
  const hasWebsite = asString(raw.hasWebsite);
  const websiteUrl = asString(raw.websiteUrl);
  const description = asString(raw.description);
  const consent =
    raw.consent === true || raw.consent === "true" || raw.consent === "on" || raw.consent === 1;

  const errors: GiveawayErrors = {};

  if (!fullName) {
    errors.fullName = "Please enter your full name.";
  } else if (fullName.length < 2) {
    errors.fullName = "Please enter at least 2 characters.";
  } else if (fullName.length > GIVEAWAY_FIELD_LIMITS.fullName) {
    errors.fullName = "Full name is too long.";
  }

  if (!businessName) {
    errors.businessName = "Please enter your business name.";
  } else if (businessName.length < 2) {
    errors.businessName = "Please enter at least 2 characters.";
  } else if (businessName.length > GIVEAWAY_FIELD_LIMITS.businessName) {
    errors.businessName = "Business name is too long.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > GIVEAWAY_FIELD_LIMITS.email || !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!whatsapp) {
    errors.whatsapp = "Please enter your WhatsApp number.";
  } else {
    const digits = normalizePhone(whatsapp);
    if (
      whatsapp.length > GIVEAWAY_FIELD_LIMITS.whatsapp ||
      !PHONE_PATTERN.test(whatsapp) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      errors.whatsapp = "Please enter a valid WhatsApp number with country code.";
    }
  }

  if (category && !GIVEAWAY_CATEGORIES.includes(category as GiveawayCategory)) {
    errors.category = "Please select a valid category.";
  }

  if (location.length > GIVEAWAY_FIELD_LIMITS.location) {
    errors.location = "Location is too long.";
  }

  if (hasWebsite && hasWebsite !== "Yes" && hasWebsite !== "No") {
    errors.hasWebsite = "Please choose Yes or No.";
  }

  if (websiteUrl) {
    if (websiteUrl.length > GIVEAWAY_FIELD_LIMITS.websiteUrl) {
      errors.websiteUrl = "Link is too long.";
    } else if (!LINK_PATTERN.test(websiteUrl)) {
      errors.websiteUrl = "Please enter a valid website or social media link.";
    }
  }

  if (description.length > GIVEAWAY_FIELD_LIMITS.description) {
    errors.description = "Description is too long.";
  }

  if (!consent) {
    errors.consent = "Please agree to the giveaway terms and privacy consent.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      fullName,
      businessName,
      email,
      whatsapp,
      category,
      location,
      hasWebsite,
      websiteUrl,
      description,
      consent,
    },
  };
}
