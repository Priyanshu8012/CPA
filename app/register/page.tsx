"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BrandEmblem } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";

interface RegisterFormState {
  pharmacyName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  gstin: string;
  drugLicense: string;
  address: string;
  password: string;
}

export default function RegisterPage() {
  const { login } = useAuth();
  const [form, setForm] = useState<RegisterFormState>({
    pharmacyName: "",
    contactPerson: "",
    mobile: "",
    email: "",
    gstin: "",
    drugLicense: "",
    address: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !form.pharmacyName.trim() ||
      !form.contactPerson.trim() ||
      !form.mobile.trim() ||
      !form.drugLicense.trim() ||
      !form.address.trim()
    ) {
      setError("Please fill all required (*) KYC fields.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/retailers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyName: form.pharmacyName,
          contactPerson: form.contactPerson,
          mobile: form.mobile,
          email: form.email,
          drugLicense: form.drugLicense,
          gstin: form.gstin,
          address: form.address,
          password: form.password,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to register retailer.");
      }
      login(form.mobile, form.pharmacyName);
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit registration."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Branded Executive Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0B1528] p-8 text-white lg:col-span-5 lg:p-10">
          <Image
            src="/images/hero-banner-2.jpg"
            alt="Chitranshu Pharmaceuticals Retailer Onboarding"
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover opacity-20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0B1528]/95 via-[#0F2142]/90 to-[#0B1528]/95"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2.5 pr-4 backdrop-blur-sm">
              <BrandEmblem className="h-7 w-auto" padded />
              <div className="leading-none">
                <span className="block text-sm font-bold text-white">
                  Chitranshu
                </span>
                <span className="block text-[9px] font-bold tracking-[0.12em] text-amber-400 uppercase mt-0.5">
                  PHARMACEUTICALS
                </span>
              </div>
            </div>

            <h2 className="mt-7 text-2xl font-extrabold tracking-tight sm:text-3xl leading-snug">
              Partner With{" "}
              <span className="text-teal-400">Chitranshu Pharma</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Complete your B2B Chemist or Hospital KYC in under 2 minutes to
              unlock wholesale PTR pricing and direct stockist dispatch.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: "/images/trust/genuine.png",
                  title: "49+ Leading Pharma Brands",
                  sub: "Direct supply from Cipla, Lupin, Mankind, Micro Labs & more",
                },
                {
                  icon: "/images/trust/gst.png",
                  title: "100% GST & Form 20B/21B Compliant",
                  sub: "Automated HSN-wise tax invoices for every order",
                },
                {
                  icon: "/images/trust/dispatch.png",
                  title: "Priority Same-Day Dispatch",
                  sub: "Fast replenishment with cold-chain temperature care",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs"
                >
                  <div className="relative h-10 w-10 shrink-0 rounded-lg bg-white p-1">
                    <Image
                      src={item.icon}
                      alt={item.title}
                      fill
                      sizes="40px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-300">{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 border-t border-white/15 pt-4 text-[11px] text-slate-300">
            GSTIN: <strong className="text-amber-400">09ABWPY2330C3ZA</strong>{" "}
            &bull; Support: <span className="text-white">+918299770727</span>
          </div>
        </div>

        {/* Right Registration Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
            B2B KYC Onboarding
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0B1528] sm:text-3xl">
            Register as Retailer / Chemist
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Open your wholesale account using your Drug License (Form 20B/21B)
            and GSTIN.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {submitted ? (
            <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-emerald-900">
              <div className="flex items-center gap-2 text-base font-bold">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Registration Submitted &amp; Account Activated!
              </div>
              <p className="mt-2 text-sm">
                Welcome, <strong>{form.pharmacyName}</strong>. Your Drug License{" "}
                <span className="font-mono font-semibold">
                  {form.drugLicense.toUpperCase()}
                </span>{" "}
                is queued for verification, and you are now signed in on{" "}
                <span className="font-semibold">{form.mobile}</span>.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0F766E]"
                >
                  Start Ordering in Catalog &rarr;
                </Link>
                <Link
                  href="/"
                  className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pharmacy-name"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Pharmacy / Hospital Name *
                  </label>
                  <input
                    id="pharmacy-name"
                    type="text"
                    value={form.pharmacyName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, pharmacyName: e.target.value }))
                    }
                    placeholder="e.g. LifeCare Medical Hall"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-person"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Owner / Contact Person *
                  </label>
                  <input
                    id="contact-person"
                    type="text"
                    value={form.contactPerson}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, contactPerson: e.target.value }))
                    }
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-mobile"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="reg-mobile"
                    type="tel"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, mobile: e.target.value }))
                    }
                    placeholder="10-digit mobile number"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="store@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-dl"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Drug License No. (20B/21B) *
                  </label>
                  <input
                    id="reg-dl"
                    type="text"
                    value={form.drugLicense}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, drugLicense: e.target.value }))
                    }
                    placeholder="e.g. UP-20B-123456"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm uppercase text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-gstin"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    GSTIN (Optional)
                  </label>
                  <input
                    id="reg-gstin"
                    type="text"
                    value={form.gstin}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, gstin: e.target.value }))
                    }
                    placeholder="15-character GSTIN"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm uppercase text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-address"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                >
                  Shop / Clinic Full Address *
                </label>
                <textarea
                  id="reg-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Shop No., Market/Road, City, District, PIN Code"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                >
                  Create Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pl-3.5 pr-16 text-sm text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B1528]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 hover:from-[#0F766E] hover:to-[#0D9488] disabled:opacity-60 transition-all"
              >
                {submitting ? "Submitting..." : "Submit Registration \u2192"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-bold text-[#0D9488] hover:underline"
            >
              Login here
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
