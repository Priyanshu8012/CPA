"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import PageBanner from "@/components/PageBanner";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function AboutContactPage() {
  const settings = useSiteSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError("Please fill in your Name, Phone Number, and Inquiry Message.");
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
    <div className="bg-slate-50">
      <PageBanner
        eyebrow="About Our Agency"
        title="Chitranshu Pharmaceuticals Agency"
        description="Supplying authentic formulations from 49+ leading pharmaceutical manufacturers to chemists, medical stores, and hospitals across Varanasi & Purvanchal."
        breadcrumb="About & Contact"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-12">
        {/* Who We Are + Compliance Highlights */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7 flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                Who We Are
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#0B1528] sm:text-3xl">
                {settings.about_headline}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                {settings.about_description}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 text-center sm:text-left">
              <div>
                <div className="text-xl font-extrabold text-[#0D9488] sm:text-2xl">
                  49+
                </div>
                <div className="text-xs font-medium text-slate-600">
                  Pharma Partners
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#0B1528] sm:text-2xl">
                  20B / 21B
                </div>
                <div className="text-xs font-medium text-slate-600">
                  Wholesale Licensed
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#D97706] sm:text-2xl">
                  100%
                </div>
                <div className="text-xs font-medium text-slate-600">
                  GST Billing
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-5">
            {[
              {
                icon: "/images/trust/genuine.png",
                title: "100% Genuine Formulations",
                desc: "Direct stockist sourcing from WHO-GMP certified manufacturers with batch & expiry verification.",
              },
              {
                icon: "/images/trust/gst.png",
                title: `GSTIN: ${settings.gstin}`,
                desc: "Complete HSN-wise GST invoicing for seamless input tax credit on every B2B purchase.",
              },
              {
                icon: "/images/trust/cold-chain.png",
                title: "Cold-Chain & Express Dispatch",
                desc: "Temperature-controlled storage and rapid same-day dispatch across Varanasi & Purvanchal.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="relative h-12 w-12 shrink-0">
                  <Image
                    src={card.icon}
                    alt={card.title}
                    fill
                    sizes="48px"
                    className="object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1528]">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Details + Google Map */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                Reach Us
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#0B1528]">
                Office &amp; Contact Details
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Office Address
              </div>
              <p className="mt-1.5 text-base font-bold text-[#0B1528]">
                {settings.address}
              </p>
              <a
                href="https://maps.google.com/maps?ll=25.288222,82.948446&z=14&t=m&hl=en-US&gl=US&mapclient=embed&q=Nathupur%20Bhullanpur%20PAC%20Varanasi"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-semibold text-[#0D9488] hover:underline"
              >
                Open in Google Maps &rarr;
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Mobile / Order Desk
              </div>
              <a
                href={`tel:${settings.phone}`}
                className="mt-1.5 block text-lg font-bold text-[#0D9488] hover:underline"
              >
                {settings.phone}
              </a>
              <p className="mt-1 text-xs text-slate-500">
                Mon &ndash; Sat: 9:30 AM &ndash; 8:00 PM
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Email Address
              </div>
              <a
                href={`mailto:${settings.email}`}
                className="mt-1.5 block text-lg font-bold text-[#0D9488] hover:underline break-all"
              >
                {settings.email}
              </a>
              <p className="mt-1 text-xs text-slate-500">
                For bulk quotations, stockist inquiries &amp; KYC verification
              </p>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-7">
            <div className="h-full min-h-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <iframe
                title="Chitranshu Pharmaceuticals Agency - Nathupur Bhullanpur P.A.C Varanasi"
                src="https://maps.google.com/maps?ll=25.288222,82.948446&z=14&t=m&hl=en-US&gl=US&output=embed&q=Nathupur%20Bhullanpur%20PAC%20Varanasi"
                className="h-full min-h-[340px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* B2B Inquiry Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-4"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                Wholesale &amp; Institutional Desk
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#0B1528] sm:text-2xl">
                Send a Bulk / B2B Inquiry
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Our Varanasi dispatch desk responds within 2 business hours.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {submitted && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              Thank you! Your inquiry has been received. Our team will contact
              you shortly.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Name / Pharmacy Name *
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. City Care Pharmacy"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="contact-phone"
                className="block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Phone Number *
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Email (Optional)
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@pharmacy.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Requirement / Message *
            </label>
            <textarea
              id="contact-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share medicine list, quantities, or agency partnership inquiry..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#0D9488] px-7 py-3 text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 transition-colors"
          >
            {submitting ? "Submitting..." : "Submit Inquiry \u2192"}
          </button>
        </form>
      </section>
    </div>
  );
}
