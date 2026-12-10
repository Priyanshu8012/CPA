"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import PageBanner from "@/components/PageBanner";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const SCALE = [
  { label: "Manufacturer partners", value: "49+" },
  { label: "SKU depth", value: "2,500+" },
  { label: "Retailer network", value: "800+" },
  { label: "Same-day coverage", value: "Varanasi & Purvanchal" },
];

const PILLARS = [
  {
    title: "Authentic sourcing",
    desc: "Direct stockist relationships with WHO-GMP manufacturers. Every batch is verified for authenticity, expiry, and cold-chain integrity before it reaches your counter.",
  },
  {
    title: "Institutional compliance",
    desc: "Form 20B / 21B wholesale licences, HSN-wise GST invoices, and full audit-ready documentation for chemists, hospitals, and institutional buyers.",
  },
  {
    title: "Reliable fulfilment",
    desc: "Temperature-controlled storage, organised dispatch desks, and same-day delivery across Varanasi & Purvanchal so your shelves stay stocked.",
  },
];

const SERVICES = [
  {
    title: "Pharmacy replenishment",
    desc: "Strip & box PTR pricing with fast turnaround for daily and weekly counter demand.",
  },
  {
    title: "Hospital & clinic supply",
    desc: "Injectable, surgical, and critical-care lines with cold-chain handling where required.",
  },
  {
    title: "Institutional tenders",
    desc: "Structured quotations, GST billing, and documentation support for bulk institutional orders.",
  },
  {
    title: "Digital retailer desk",
    desc: "Mobile app ordering with live wholesale rates for registered pharmacy accounts.",
  },
];

const CREDENTIALS = [
  { label: "Drug licences", value: "Form 20B / 21B wholesale" },
  { label: "GSTIN", valueKey: "gstin" as const },
  { label: "Invoicing", value: "100% GST · HSN-wise" },
  { label: "Quality standard", value: "WHO-GMP manufacturer network" },
];

function buildFaqs(settings: {
  phone: string;
  email: string;
  gstin: string;
  company_name: string;
}) {
  return [
    {
      question: "Who can purchase from Chitranshu Pharmaceuticals?",
      answer:
        "We supply only licensed chemists, medical stores, hospitals, clinics, and institutional buyers. Patients and retail consumers cannot place orders with us.",
    },
    {
      question: "What licences and GST details do you operate under?",
      answer: `${settings.company_name} is a licensed wholesale agency holding Form 20B / 21B drug licences. Our GSTIN is ${settings.gstin}. Every B2B sale is billed with HSN-wise GST invoices for input tax credit.`,
    },
    {
      question: "Do you deliver across Varanasi and Purvanchal?",
      answer:
        "Yes. We provide same-day dispatch across Varanasi & Purvanchal wherever coverage and stock allow. Cold-chain products (insulin, biologicals, selected injectables) are handled with temperature-controlled storage and dispatch.",
    },
    {
      question: "How do I register as a retailer and start ordering?",
      answer:
        "Register your pharmacy on our website with shop and licence details. Once verified, you can order via the retailer Android app, call the order desk, or submit a bulk inquiry on this page.",
    },
    {
      question: "Are medicines sourced from authentic manufacturers?",
      answer:
        "Yes. We maintain direct stockist relationships with WHO-GMP manufacturers and run batch, expiry, and authenticity checks before stock leaves our godown.",
    },
    {
      question: "What are your office hours and how can I reach the desk?",
      answer: `Our order desk operates Monday–Saturday, 9:30 AM – 8:00 PM IST. Call ${settings.phone} or email ${settings.email}. For partnership or bulk requirements, use the inquiry form on this page.`,
    },
    {
      question: "Do you support institutional / tender supply?",
      answer:
        "Yes. We provide structured quotations, GST billing, and documentation support for hospital and institutional bulk orders. Share your requirement list with the B2B desk for a formal response.",
    },
    {
      question: "Is there a mobile app for wholesale ordering?",
      answer:
        "Yes. Registered retailers can download the Chitranshu Pharma Android app for live strip & box PTR, bulk carting, and order tracking. Google Play listing is in progress; APK download is available on the Download App page.",
    },
  ];
}

export default function AboutContactPage() {
  const settings = useSiteSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = buildFaqs(settings);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError("Please fill in Name, Phone, and Message.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, message }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to submit inquiry.");
      }
      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[var(--background)]">
      <PageBanner
        eyebrow="Chitranshu Pharmaceuticals"
        title="The wholesale backbone for chemists across Varanasi & Purvanchal"
        description="Licensed pharmaceutical distribution built on authentic sourcing, GST-compliant billing, and same-day fulfilment for pharmacies, hospitals, and clinics."
        breadcrumb="About & Contact"
      />

      {/* Scale strip — big-brand signal */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0">
          {SCALE.map((item) => (
            <div key={item.label} className="px-5 py-7 sm:px-6 lg:px-8">
              <p className="text-2xl font-extrabold tracking-[-0.04em] text-[var(--brand-navy)] sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Brand story */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="section-label">About the agency</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-4xl">
              {settings.about_headline}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              {settings.about_description}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              From tablets and capsules to syrups, injectables, surgicals, and
              OTC lines — we operate as a single wholesale partner for licensed
              retailers who need depth of range, transparent PTR pricing, and a
              desk that responds when the counter is busy.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Every order is handled with the discipline of a regulated
              distribution house: documented sourcing, expiry discipline,
              cold-chain where required, and invoices your accountant can trust.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="btn-primary !px-6"
              >
                Browse catalog
              </Link>
              <Link
                href="/register"
                className="btn-secondary !px-6"
              >
                Register as retailer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              How we operate
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-3xl">
              Built like an enterprise distribution house
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Three standards that define every shipment leaving our godown.
            </p>
          </div>

          <div className="mt-10 grid gap-0 border border-slate-200 divide-y divide-slate-200 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {PILLARS.map((item, i) => (
              <div key={item.title} className="bg-white px-6 py-8 sm:px-8">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[var(--brand-navy)]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Who we serve
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-3xl">
              One partner. Multiple desks.
            </h2>
          </div>
        </div>

        <ul className="mt-2 divide-y divide-slate-200">
          {SERVICES.map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:gap-10"
            >
              <h3 className="w-full shrink-0 text-base font-bold text-[var(--brand-navy)] sm:w-56 sm:text-lg">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Credentials */}
      <section className="border-y border-slate-200 bg-[var(--brand-navy)] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300/80">
              Licences &amp; compliance
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
              Regulated. Documented. Audit-ready.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              We trade only as a licensed wholesale agency — with transparent
              GST billing and manufacturer-backed inventory your business can
              rely on.
            </p>
          </div>

          <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CREDENTIALS.map((item) => (
              <div
                key={item.label}
                className="border-t border-white/15 pt-4"
              >
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  {item.label}
                </dt>
                <dd className="mt-2 text-base font-semibold text-white sm:text-lg">
                  {"valueKey" in item && item.valueKey === "gstin"
                    ? settings.gstin
                    : item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Contact + map */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-8 lg:col-span-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                Head office
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-3xl">
                Visit or call the order desk
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Mon–Sat · 9:30 AM – 8:00 PM IST
              </p>
            </div>

            <div className="space-y-6 border-t border-slate-200 pt-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Address
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[var(--brand-navy)]">
                  {settings.address}
                </p>
                <a
                  href="https://maps.google.com/maps?ll=25.288222,82.948446&z=14&t=m&hl=en-US&gl=US&mapclient=embed&q=Nathupur%20Bhullanpur%20PAC%20Varanasi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-brand mt-1.5 inline-block text-xs"
                >
                  Open in Google Maps →
                </a>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Order desk
                </div>
                <a
                  href={`tel:${settings.phone}`}
                  className="mt-1.5 block text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] transition-colors hover:text-[var(--brand-accent)]"
                >
                  {settings.phone}
                </a>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Email
                </div>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-1.5 block text-sm font-semibold text-[var(--brand-navy)] transition-colors hover:text-[var(--brand-accent)] break-all"
                >
                  {settings.email}
                </a>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Company
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[var(--brand-navy)]">
                  {settings.company_name}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full min-h-[360px] overflow-hidden border border-slate-200 bg-white">
              <iframe
                title="Chitranshu Pharmaceuticals Agency - Nathupur Bhullanpur P.A.C Varanasi"
                src="https://maps.google.com/maps?ll=25.288222,82.948446&z=14&t=m&hl=en-US&gl=US&output=embed&q=Nathupur%20Bhullanpur%20PAC%20Varanasi"
                className="h-full min-h-[360px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Inquiry form */}
      <section className="border-t border-slate-200 bg-[#faf8f3]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
            <div className="w-full shrink-0 lg:w-[320px]">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D2B23E]">
                B2B desk
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
                Bulk / partnership inquiry
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Share pharmacy details or your medicine list. Our desk typically
                responds within 2 business hours.
              </p>

              <dl className="mt-8 space-y-5 border-t border-slate-200 pt-6">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Order desk
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`tel:${settings.phone}`}
                      className="text-sm font-semibold text-[#0B0B0B] transition-colors hover:text-[#D2B23E]"
                    >
                      {settings.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Email
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-all text-sm font-semibold text-[#0B0B0B] transition-colors hover:text-[#D2B23E]"
                    >
                      {settings.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Hours
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-slate-600">
                    Mon – Sat · 9:30 AM – 8:00 PM
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    GSTIN
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold tracking-wide text-[#D2B23E]">
                    {settings.gstin}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="min-w-0 flex-1">
              <form
                onSubmit={handleSubmit}
                className="w-full border border-slate-200 bg-white p-6 sm:p-8"
              >
                {error && (
                  <div className="mb-5 border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                    {error}
                  </div>
                )}

                {submitted && (
                  <div className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    Inquiry received. Our team will contact you shortly.
                  </div>
                )}

                <div className="flex w-full flex-col gap-5">
                  <div className="w-full">
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Name / pharmacy *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. City Care Pharmacy"
                      className="input-field !mt-0 box-border block w-full"
                    />
                  </div>

                  <div className="flex w-full flex-col gap-5 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="contact-phone"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                      >
                        Phone *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="input-field !mt-0 box-border block w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                      >
                        Email (optional)
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@pharmacy.com"
                        className="input-field !mt-0 box-border block w-full"
                      />
                    </div>
                  </div>

                  <div className="w-full">
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Requirement *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Medicine list, quantities, or partnership inquiry…"
                      className="input-field !mt-0 box-border block min-h-[140px] w-full resize-y"
                    />
                  </div>
                </div>

                <div className="mt-6 flex w-full flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    For licensed chemists, hospitals &amp; institutions only.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary shrink-0 !px-8 disabled:opacity-60"
                  >
                    {submitting ? "Submitting…" : "Submit inquiry"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="about-faq-heading"
        className="border-t border-slate-200 bg-[var(--background)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              FAQ
            </p>
            <h2
              id="about-faq-heading"
              className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-3xl"
            >
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Clear answers for chemists, hospitals, and institutional buyers
              working with our wholesale desk.
            </p>

            <div className="mt-8 border-t border-slate-200">
              {faqs.map((item, index) => {
                const isOpen = openFaq === index;
                const panelId = `faq-panel-${index}`;
                const buttonId = `faq-button-${index}`;

                return (
                  <div key={item.question} className="border-b border-slate-200">
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenFaq(isOpen ? null : index)
                        }
                        className="flex w-full items-start justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--brand-accent)]"
                      >
                        <span className="text-sm font-bold text-[var(--brand-navy)] sm:text-base">
                          {item.question}
                        </span>
                        <span
                          aria-hidden
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-500 transition-transform ${
                            isOpen ? "rotate-45 text-[var(--brand-accent)]" : ""
                          }`}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className={isOpen ? "pb-5" : undefined}
                    >
                      <p className="pr-10 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-8 text-sm text-slate-500">
              Still need help? Call{" "}
              <a
                href={`tel:${settings.phone}`}
                className="link-brand"
              >
                {settings.phone}
              </a>{" "}
              or{" "}
              <a
                href="#contact-name"
                className="link-brand"
              >
                send a bulk inquiry
              </a>
              .
            </p>
          </div>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </section>
    </div>
  );
}
