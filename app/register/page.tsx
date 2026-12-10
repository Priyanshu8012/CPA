"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import BrandLogo from "@/components/BrandLogo";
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

const inputClass =
  "mt-1.5 w-full rounded-[10px] border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-slate-400 outline-none transition-colors focus:border-[#D2B23E]";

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
      setError("Please fill all required (*) fields.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError("Enter a valid 10-digit Indian mobile number.");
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
    <div className="min-h-[calc(100vh-8rem)] bg-[var(--background)]">
      <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-12">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-[#0B0B0B] text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <Image
            src="/images/hero-banner-2.jpg"
            alt=""
            fill
            priority
            sizes="42vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[#0B0B0B]/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/55 to-[#0B0B0B]/40" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
            <BrandLogo variant="dark" />

            <div className="max-w-md">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Retailer onboarding
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] leading-tight xl:text-4xl">
                Open your wholesale account
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Register with your Drug License and start ordering at PTR with
                GST-compliant invoicing.
              </p>

              <dl className="mt-8 space-y-4 border-t border-white/15 pt-6 text-sm">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    What you need
                  </dt>
                  <dd className="mt-2 text-slate-300">
                    Pharmacy/hospital name, Drug License (20B/21B), mobile, and
                    address. GSTIN optional.
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    After registration
                  </dt>
                  <dd className="mt-2 text-slate-300">
                    Browse catalog, view PTR, and place bulk orders while KYC is
                    verified.
                  </dd>
                </div>
              </dl>
            </div>

            <p className="relative z-10 text-[11px] text-slate-400">
              GSTIN{" "}
              <span className="font-semibold tracking-wide text-[#E0C86A]">
                09ABWPY2330C3ZA
              </span>
              <span className="mx-2 text-white/20">·</span>
              Support +918299770727
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <section className="flex justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:py-12">
          <div className="w-full max-w-xl">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-[#D2B23E]"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
              Back to website
            </Link>

            <div className="mb-8 lg:hidden">
              <BrandLogo />
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              New account
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
              Register as retailer
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              For licensed chemists, medical stores, and hospitals only.
            </p>

            {error && (
              <div className="mt-5 border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {submitted ? (
              <div className="mt-8 border border-slate-200 bg-white p-6">
                <p className="text-sm font-bold text-[#0B0B0B]">
                  Registration submitted
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Welcome, <strong>{form.pharmacyName}</strong>. License{" "}
                  <span className="font-mono font-semibold">
                    {form.drugLicense.toUpperCase()}
                  </span>{" "}
                  is queued for verification. You are signed in on{" "}
                  <strong>{form.mobile}</strong>.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/products"
                    className="rounded-[10px] bg-[#D2B23E] px-5 py-2.5 text-xs font-semibold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white"
                  >
                    Start ordering
                  </Link>
                  <Link
                    href="/"
                    className="rounded-[10px] border border-slate-200 px-5 py-2.5 text-xs font-semibold text-[#0B0B0B] hover:bg-slate-50"
                  >
                    Back to home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="pharmacy-name"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Pharmacy / hospital name *
                    </label>
                    <input
                      id="pharmacy-name"
                      type="text"
                      value={form.pharmacyName}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, pharmacyName: e.target.value }))
                      }
                      placeholder="e.g. LifeCare Medical Hall"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-person"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Owner / contact *
                    </label>
                    <input
                      id="contact-person"
                      type="text"
                      value={form.contactPerson}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          contactPerson: e.target.value,
                        }))
                      }
                      placeholder="Full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-mobile"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Mobile *
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      value={form.mobile}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, mobile: e.target.value }))
                      }
                      placeholder="10-digit mobile"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Email
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="store@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-dl"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Drug license (20B/21B) *
                    </label>
                    <input
                      id="reg-dl"
                      type="text"
                      value={form.drugLicense}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, drugLicense: e.target.value }))
                      }
                      placeholder="e.g. UP-20B-123456"
                      className={`${inputClass} uppercase`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-gstin"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      GSTIN
                    </label>
                    <input
                      id="reg-gstin"
                      type="text"
                      value={form.gstin}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, gstin: e.target.value }))
                      }
                      placeholder="15-character GSTIN"
                      className={`${inputClass} uppercase`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-address"
                    className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                  >
                    Shop / clinic address *
                  </label>
                  <textarea
                    id="reg-address"
                    rows={2}
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                    placeholder="Shop no., market/road, city, PIN"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                  >
                    Create password *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, password: e.target.value }))
                      }
                      placeholder="Minimum 6 characters"
                      className={`${inputClass} pr-16`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-[calc(50%+0.3rem)] -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B0B0B]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-[10px] bg-[#D2B23E] py-3.5 text-sm font-semibold text-[#0B0B0B] transition-colors hover:bg-[#0B0B0B] hover:text-white disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Submit registration"}
                </button>

                <p className="text-[11px] leading-relaxed text-slate-400">
                  By registering you confirm you are a licensed retailer or
                  healthcare institution. Patient retail accounts are not
                  accepted.
                </p>
              </form>
            )}

            <p className="mt-8 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#D2B23E] hover:text-[#B89930]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
