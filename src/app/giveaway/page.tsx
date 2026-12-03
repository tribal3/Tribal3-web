import type { Metadata } from "next";
import GiveawayForm from "@/components/giveaway/GiveawayForm";
import { HiCheckCircle, HiGift } from "react-icons/hi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Year Free Website Giveaway",
  description:
    "Enter the Tribal 3 New Year Free Website Giveaway for a chance to win a professionally designed website for your business. Register free in under two minutes.",
  keywords: [
    "free website giveaway",
    "New Year giveaway",
    "free website for business",
    "Tribal 3 giveaway",
    "tribal3 free website",
    "website lucky draw",
  ],
  alternates: { canonical: "/giveaway" },
};

const benefits = [
  "A complete, professionally designed business website",
  "Mobile-friendly, fast and built to convert visitors",
  "Free to enter with no purchase necessary",
  "Open to businesses of every size and industry",
];

const steps = [
  "Fill in your details in the registration form.",
  "Receive a confirmation email with your registration ID.",
  "Our team will contact the lucky winner using the details provided.",
];

export default function GiveawayPage() {
  const enabled = process.env.GIVEAWAY_REGISTRATION_ENABLED !== "false";

  return (
    <section className="relative overflow-hidden bg-dark-900 pt-28 pb-16 sm:pt-32 sm:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[38rem] max-w-full -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300">
            <HiGift className="text-sm" />
            New Year Giveaway
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">
            Win a Free <span className="text-gradient">Website</span> for Your Business
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-gray-400 sm:text-base">
            Enter the TRIBAL&sup3; New Year Lucky Draw for a chance to win a
            professionally designed website. It only takes a couple of minutes to
            register &mdash; and entering is completely free.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
          <aside className="order-2 space-y-5 lg:order-1">
            <div className="glass-card rounded-2xl p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-white sm:text-xl">
                What&apos;s Included
              </h2>
              <ul className="mt-4 space-y-3">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <HiCheckCircle className="mt-0.5 shrink-0 text-lg text-cyan-400" />
                    <span className="text-sm leading-relaxed text-gray-400">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-white sm:text-xl">
                How It Works
              </h2>
              <ol className="mt-4 space-y-4">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-500/10 text-xs font-bold text-cyan-300">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-gray-400">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4 text-xs leading-relaxed text-gray-400">
              Registration availability may change without notice. All entries are
              subject to the giveaway terms and our privacy policy.
            </div>
          </aside>

          <div className="order-1 lg:order-2">
            <GiveawayForm enabled={enabled} />
          </div>
        </div>
      </div>
    </section>
  );
}
