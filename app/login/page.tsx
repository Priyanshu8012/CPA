"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { BrandEmblem } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/products";
  const reason = searchParams.get("reason");

  const { isAuthenticated, user, login, logout } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Enter your registered Mobile/Email and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: {
          name: string;
          email: string;
          phone: string | null;
          role: string;
        };
      };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Invalid Mobile/Email or password.");
        return;
      }
      login(
        data.user.email || data.user.phone || identifier.trim(),
        data.user.name,
        data.user.role
      );
      router.push(redirectPath);
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Branded Executive Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0B1528] p-8 text-white lg:col-span-5 lg:p-10">
          <Image
            src="/images/hero-banner.jpg"
            alt="Chitranshu Pharmaceuticals"
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover opacity-20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0B1528]/95 via-[#0F2142]/90 to-[#0B1528]/95"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 pr-4 backdrop-blur-sm border border-white/15">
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
              B2B Chemist &amp; Hospital{" "}
              <span className="text-teal-400">Ordering Portal</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Access live wholesale PTR rates, batch-verified stock from 49+
              pharma brands, and instant GST billing.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: "/images/trust/genuine.png",
                  title: "100% Genuine WHO-GMP Stock",
                  sub: "Direct sourcing from top pharmaceutical companies",
                },
                {
                  icon: "/images/trust/gst.png",
                  title: "HSN-Wise GST Billing",
                  sub: "Seamless input tax credit & ledger statements",
                },
                {
                  icon: "/images/trust/dispatch.png",
                  title: "Same-Day Express Dispatch",
                  sub: "Fast doorstep delivery to pharmacies & clinics",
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
            &bull; Form 20B / 21B Verified
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
              Retailer Portal
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-[#0B1528] sm:text-3xl">
              Chemist / B2B Login
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Sign in to add medicines to your cart, view PTR rates, and track
              orders.
            </p>

            {reason === "cart" && !isAuthenticated && (
              <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                Login required: Please sign in first to add products to your
                cart.
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-emerald-900">
                <div className="flex items-center gap-2 text-base font-bold">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Signed in as {user.name}
                </div>
                <p className="mt-1.5 text-xs text-emerald-800">
                  Your B2B account is active. You can browse PTR rates, add
                  medicines to your cart, and place wholesale orders.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/products"
                    className="rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0F766E]"
                  >
                    Go to Products Catalog &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                  >
                    Registered Mobile Number or Email *
                  </label>
                  <div className="relative mt-1.5">
                    <svg
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <input
                      id="login-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. 9876543210 or shop@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-3 pl-10 pr-4 text-sm text-[#0B1528] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-600"
                    >
                      Password *
                    </label>
                    <Link
                      href="/about"
                      className="text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      Need help?
                    </Link>
                  </div>
                  <div className="relative mt-1.5">
                    <svg
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" />
                    </svg>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-3 pl-10 pr-16 text-sm text-[#0B1528] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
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
                  className="w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 hover:from-[#0F766E] hover:to-[#0D9488] transition-all"
                >
                  Login &amp; Continue &rarr;
                </button>
              </form>
            )}

            <div className="mt-7 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
              New chemist or hospital buyer?{" "}
              <Link
                href="/register"
                className="font-bold text-[#0D9488] hover:underline"
              >
                Register your Pharmacy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-slate-500">
          Loading login...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
