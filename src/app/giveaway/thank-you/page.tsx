import type { Metadata } from "next";
import Link from "next/link";
import { HiCheckCircle, HiHome } from "react-icons/hi";

export const metadata: Metadata = {
  title: "You're Entered",
  description: "Your entry for the Tribal 3 New Year Free Website Giveaway has been received.",
  robots: { index: false, follow: false },
};

export default async function GiveawayThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ rid?: string }>;
}) {
  const { rid } = await searchParams;
  const registrationId = typeof rid === "string" ? rid : "";

  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-dark-900 pt-28 pb-16 sm:pt-32 sm:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-80 w-[38rem] max-w-full -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-xl px-4 sm:px-6">
        <div className="glass-card rounded-3xl p-6 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10">
            <HiCheckCircle className="text-3xl text-cyan-400" />
          </span>
          <h1 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
            You&apos;re <span className="text-gradient">In!</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-gray-400 sm:text-base">
            Thank you for entering the Tribal 3 New Year Free Website Giveaway. Your
            registration has been received successfully, and a confirmation email is on
            its way.
          </p>

          {registrationId && (
            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-dark-600/60 bg-dark-700/60 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Registration ID
              </p>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-cyan-300">
                {registrationId}
              </p>
            </div>
          )}

          <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-gray-500">
            Please keep your registration ID safe. The lucky winner will be contacted
            using the email address or WhatsApp number provided in the entry.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-semibold text-cyan-50 shadow-lg shadow-cyan-500/25 ring-1 ring-inset ring-[#bcdcff]/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/40"
            >
              <HiHome className="text-base" />
              Return to Homepage
            </Link>
            <Link
              href="/#contact"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-dark-600/60 px-6 py-3 text-sm font-semibold text-gray-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
            >
              Contact Tribal 3
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
