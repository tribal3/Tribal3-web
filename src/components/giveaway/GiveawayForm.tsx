"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HiArrowRight, HiChevronDown, HiGift } from "react-icons/hi";
import {
  GIVEAWAY_CATEGORIES,
  validateGiveawaySubmission,
  type GiveawayErrors,
  type GiveawayField,
  type GiveawaySubmission,
} from "@/lib/giveaway";

const initialValues: GiveawaySubmission = {
  fullName: "",
  businessName: "",
  email: "",
  whatsapp: "",
  category: "",
  location: "",
  hasWebsite: "",
  websiteUrl: "",
  description: "",
  consent: false,
};

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border ${
    hasError ? "border-red-400/60" : "border-dark-600"
  } bg-dark-700 px-4 py-3 text-base text-white placeholder-gray-500 transition-colors focus:border-cyan-400/50 focus:outline-none sm:px-5 sm:py-3.5`;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-red-400">
      {message}
    </p>
  );
}

export default function GiveawayForm({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState<GiveawaySubmission>(initialValues);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [errors, setErrors] = useState<GiveawayErrors>({});
  const [formError, setFormError] = useState("");

  const setField = <K extends GiveawayField>(field: K, value: GiveawaySubmission[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    setFormError("");
    const validation = validateGiveawaySubmission(values);
    if (!validation.ok) {
      setErrors(validation.errors);
      setFormError("Please check the highlighted fields and try again.");
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/giveaway", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...validation.data, companyWebsite: honeypot }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        errors?: GiveawayErrors;
        registrationId?: string;
      };

      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      const registrationId = data.registrationId || "";
      router.push(
        `/giveaway/thank-you${registrationId ? `?rid=${encodeURIComponent(registrationId)}` : ""}`
      );
    } catch (error) {
      setStatus("idle");
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  };

  if (!enabled) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 text-center sm:p-10"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
          <HiGift className="text-2xl text-cyan-400" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-white">Registration Is Closed</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-400 sm:text-base">
          Entries for the Tribal 3 New Year Free Website Giveaway are not open right
          now. Please check back soon or get in touch with our team.
        </p>
        <Link
          href="/#contact"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/20 px-6 py-3 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/30"
        >
          Contact Tribal 3
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="glass-card rounded-3xl p-5 sm:p-7"
    >
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-500/10">
          <HiGift className="text-xl text-cyan-400" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">Registration Form</h2>
          <p className="mt-1 text-sm text-gray-400">
            Fields marked with <span className="text-cyan-400">*</span> are required.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <input
          type="text"
          name="companyWebsite"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-sm text-gray-400">
              Full Name <span className="text-cyan-400">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(event) => setField("fullName", event.target.value)}
              placeholder="Your full name"
              maxLength={120}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
              className={inputClass(Boolean(errors.fullName))}
            />
            <FieldError id="fullName-error" message={errors.fullName} />
          </div>

          <div>
            <label htmlFor="businessName" className="mb-1.5 block text-sm text-gray-400">
              Business Name <span className="text-cyan-400">*</span>
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              autoComplete="organization"
              value={values.businessName}
              onChange={(event) => setField("businessName", event.target.value)}
              placeholder="Your business name"
              maxLength={160}
              aria-invalid={Boolean(errors.businessName)}
              aria-describedby={errors.businessName ? "businessName-error" : undefined}
              className={inputClass(Boolean(errors.businessName))}
            />
            <FieldError id="businessName-error" message={errors.businessName} />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm text-gray-400">
              Email Address <span className="text-cyan-400">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              placeholder="you@example.com"
              maxLength={254}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClass(Boolean(errors.email))}
            />
            <FieldError id="email-error" message={errors.email} />
          </div>

          <div>
            <label htmlFor="whatsapp" className="mb-1.5 block text-sm text-gray-400">
              WhatsApp Number <span className="text-cyan-400">*</span>
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.whatsapp}
              onChange={(event) => setField("whatsapp", event.target.value)}
              placeholder="+92 300 1234567"
              maxLength={30}
              aria-invalid={Boolean(errors.whatsapp)}
              aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
              className={inputClass(Boolean(errors.whatsapp))}
            />
            <FieldError id="whatsapp-error" message={errors.whatsapp} />
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm text-gray-400">
              Business Category
            </label>
            <div className="relative">
              <select
                id="category"
                name="category"
                value={values.category}
                onChange={(event) => setField("category", event.target.value)}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "category-error" : undefined}
                className={`${inputClass(Boolean(errors.category))} appearance-none pr-10`}
              >
                <option value="">Select a category</option>
                {GIVEAWAY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <HiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <FieldError id="category-error" message={errors.category} />
          </div>

          <div>
            <label htmlFor="location" className="mb-1.5 block text-sm text-gray-400">
              Business Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              autoComplete="address-level2"
              value={values.location}
              onChange={(event) => setField("location", event.target.value)}
              placeholder="City, country"
              maxLength={160}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? "location-error" : undefined}
              className={inputClass(Boolean(errors.location))}
            />
            <FieldError id="location-error" message={errors.location} />
          </div>

          <div>
            <label htmlFor="hasWebsite" className="mb-1.5 block text-sm text-gray-400">
              Do you have an existing website?
            </label>
            <div className="relative">
              <select
                id="hasWebsite"
                name="hasWebsite"
                value={values.hasWebsite}
                onChange={(event) => setField("hasWebsite", event.target.value)}
                aria-invalid={Boolean(errors.hasWebsite)}
                aria-describedby={errors.hasWebsite ? "hasWebsite-error" : undefined}
                className={`${inputClass(Boolean(errors.hasWebsite))} appearance-none pr-10`}
              >
                <option value="">Select an option</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <HiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <FieldError id="hasWebsite-error" message={errors.hasWebsite} />
          </div>

          <div>
            <label htmlFor="websiteUrl" className="mb-1.5 block text-sm text-gray-400">
              Website or Social Media Link
            </label>
            <input
              id="websiteUrl"
              name="websiteUrl"
              type="text"
              value={values.websiteUrl}
              onChange={(event) => setField("websiteUrl", event.target.value)}
              placeholder="https://yourbusiness.com or @yourhandle"
              maxLength={300}
              aria-invalid={Boolean(errors.websiteUrl)}
              aria-describedby={errors.websiteUrl ? "websiteUrl-error" : undefined}
              className={inputClass(Boolean(errors.websiteUrl))}
            />
            <FieldError id="websiteUrl-error" message={errors.websiteUrl} />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm text-gray-400">
            Brief Business Description
          </label>
          <textarea
            id="description"
            name="description"
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
            placeholder="Tell us a little about what your business does."
            rows={4}
            maxLength={1000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "description-error" : undefined}
            className={`${inputClass(Boolean(errors.description))} resize-none`}
          />
          <FieldError id="description-error" message={errors.description} />
        </div>

        <div>
          <label className="flex items-start gap-3 rounded-xl border border-dark-600/60 bg-dark-700/60 p-4 text-sm leading-relaxed text-gray-400">
            <input
              id="consent"
              name="consent"
              type="checkbox"
              checked={values.consent}
              onChange={(event) => setField("consent", event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#0f64c6]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-cyan-400 hover:underline">
                Giveaway Terms &amp; Conditions
              </Link>{" "}
              and consent to the{" "}
              <Link href="/privacy-policy" className="text-cyan-400 hover:underline">
                Privacy Policy
              </Link>
              . <span className="text-cyan-400">*</span>
            </span>
          </label>
          <FieldError id="consent-error" message={errors.consent} />
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-semibold text-cyan-50 shadow-lg shadow-cyan-500/25 ring-1 ring-inset ring-[#bcdcff]/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/40 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
        >
          {status === "submitting" ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-50/40 border-t-cyan-50" />
              Submitting...
            </>
          ) : (
            <>
              Enter the Lucky Draw
              <HiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
