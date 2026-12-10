"use client";

import Link from "next/link";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import PageBanner from "@/components/PageBanner";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const HIGHLIGHTS = [
  { value: "Live PTR", label: "Strip & box rates" },
  { value: "2,500+", label: "Wholesale SKUs" },
  { value: "Same-day", label: "Dispatch window" },
  { value: "GST", label: "Ready invoices" },
];

const FEATURES = [
  {
    title: "Live wholesale pricing",
    desc: "See strip and box PTR in real time — no calling the desk for every rate check before you replenish.",
  },
  {
    title: "Search by brand or salt",
    desc: "Find medicines the way your counter works: brand name, salt composition, or manufacturer.",
  },
  {
    title: "Fast bulk carting",
    desc: "Add packs in quantity, review cart totals, and place B2B orders without WhatsApp back-and-forth.",
  },
  {
    title: "Order tracking",
    desc: "Follow order status from confirmation to dispatch so your pharmacy knows when stock is on the way.",
  },
  {
    title: "Account-linked catalog",
    desc: "Registered chemists get the full wholesale list tied to your licensed retailer account.",
  },
  {
    title: "Desk-ready support",
    desc: "Need a substitute or cold-chain SKU? Reach the order desk from the same workflow your team already uses.",
  },
];

const STEPS = [
  {
    title: "Register your pharmacy",
    desc: "Create a retailer account with your shop details so we can verify licence and open wholesale access.",
  },
  {
    title: "Install the Android APK",
    desc: "Download the Chitranshu Pharma app, allow install from trusted source, and sign in with your retailer credentials.",
  },
  {
    title: "Order with live PTR",
    desc: "Browse catalog, add strip or box quantities, and submit — our desk picks up fulfilment the same day where coverage allows.",
  },
];

const AUDIENCE = [
  {
    title: "Retail chemists",
    desc: "Daily and weekly counter replenishment with transparent strip/box pricing.",
  },
  {
    title: "Medical stores",
    desc: "Deeper range across tablets, syrups, injectables, surgicals, and OTC lines.",
  },
  {
    title: "Hospital pharmacies",
    desc: "Critical and cold-chain lines with documented wholesale billing.",
  },
];

const REQUIREMENTS = [
  "Android 8.0 or newer",
  "Active retailer registration with Chitranshu Pharma",
  "Valid drug licence for wholesale purchase",
  "Stable mobile data or Wi-Fi for live PTR sync",
];

export default function DownloadAppPage() {
  const settings = useSiteSettings();

  return (
    <div className="bg-[var(--background)]">
      <PageBanner
        eyebrow={`Retailer app · ${settings.app_version}`}
        title="Wholesale ordering, built for the pharmacy counter"
        description="Live strip & box PTR, fast bulk carts, and same-day desk fulfilment — the Chitranshu Pharma Android app for licensed chemists across Varanasi & Purvanchal."
        breadcrumb="Download App"
      />

      {/* App highlights */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="px-5 py-7 sm:px-6 lg:px-8">
              <p className="text-2xl font-extrabold tracking-[-0.04em] text-[#0B0B0B] sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <AppDownloadBanner variant="page" />

      {/* Features */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D2B23E]">
              Product capabilities
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
              Everything your counter needs from a wholesale desk
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Designed for busy pharmacies — not patients, not consumer marketplaces.
            </p>
          </div>

          <div className="mt-10 grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item, i) => (
              <div key={item.title} className="bg-white px-6 py-7 sm:px-7">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#0B0B0B]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D2B23E]">
            Get started
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
            Three steps to wholesale ordering on mobile
          </h2>
        </div>

        <ol className="mt-10 grid gap-0 border border-slate-200 bg-white lg:grid-cols-3 lg:divide-x lg:divide-slate-200">
          {STEPS.map((step, i) => (
            <li key={step.title} className="px-6 py-8 sm:px-8">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#0B0B0B] text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#0B0B0B]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Audience + requirements */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D2B23E]">
              Built for licensed trade
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
              Who the retailer app is for
            </h2>
            <ul className="mt-8 divide-y divide-slate-200 border-t border-slate-200">
              {AUDIENCE.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-10"
                >
                  <h3 className="w-full shrink-0 text-base font-bold text-[#0B0B0B] sm:w-44">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full border border-slate-200 bg-[var(--background)] p-6 sm:p-8">
              <h3 className="text-lg font-bold text-[#0B0B0B]">
                Device &amp; access requirements
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Keep these ready before you install.
              </p>
              <ul className="mt-6 space-y-3">
                {REQUIREMENTS.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-relaxed text-slate-700"
                  >
                    <span
                      aria-hidden
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D2B23E]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trust + CTA */}
      <section className="bg-[#0B0B0B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-14">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300/80">
                Enterprise-grade B2B access
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                Same agency. Faster counter workflow.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                The app connects you to {settings.company_name} — licensed
                wholesale, GST-ready billing, and the manufacturer network your
                pharmacy already trusts. Not for patients or retail consumers.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <a
                href="#download"
                className="inline-flex items-center justify-center rounded-[10px] bg-[#D2B23E] px-6 py-3 text-sm font-semibold text-[#0B0B0B] transition-colors hover:bg-[#0B0B0B] hover:text-white"
              >
                Download Android APK
              </a>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-[10px] border border-white/25 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/50"
              >
                Register pharmacy
              </Link>
            </div>
          </div>

          <dl className="mt-12 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Order desk
              </dt>
              <dd className="mt-2">
                <a
                  href={`tel:${settings.phone}`}
                  className="text-base font-semibold text-white hover:text-amber-300 transition-colors"
                >
                  {settings.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Support email
              </dt>
              <dd className="mt-2">
                <a
                  href={`mailto:${settings.email}`}
                  className="text-base font-semibold text-white hover:text-amber-300 transition-colors break-all"
                >
                  {settings.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Coverage
              </dt>
              <dd className="mt-2 text-base font-semibold text-white">
                Varanasi &amp; Purvanchal
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
