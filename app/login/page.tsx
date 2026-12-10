"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import BrandLogo from "@/components/BrandLogo";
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
      setError("Enter your registered mobile/email and password.");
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
        setError(data.error ?? "Invalid mobile/email or password.");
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

  const inputClass =
    "mt-1.5 w-full rounded-[10px] border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#0B0B0B] placeholder:text-slate-400 outline-none transition-colors focus:border-[#D2B23E]";

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-[var(--background)]">
      <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-12">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-[#0B0B0B] text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <Image
            src="/images/hero-banner.jpg"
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
                Retailer portal
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] leading-tight xl:text-4xl">
                Wholesale ordering for chemists &amp; hospitals
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Live PTR, authorised brand stock, and HSN-wise GST invoices —
                built for licensed pharmacy counters.
              </p>

              <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-slate-300">
                <li className="flex gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D2B23E]" />
                  Genuine stock from WHO-GMP manufacturers
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D2B23E]" />
                  Same-day dispatch across Varanasi &amp; Purvanchal
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D2B23E]" />
                  Cold-chain handling for critical formulations
                </li>
              </ul>
            </div>

            <p className="relative z-10 text-[11px] text-slate-400">
              GSTIN{" "}
              <span className="font-semibold tracking-wide text-[#E0C86A]">
                09ABWPY2330C3ZA
              </span>
              <span className="mx-2 text-white/20">·</span>
              Form 20B / 21B wholesale
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:py-14">
          <div className="w-full max-w-md">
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
              Sign in
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#0B0B0B] sm:text-3xl">
              Chemist login
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Access PTR rates, cart, and order tracking for your registered
              account.
            </p>

            {reason === "cart" && !isAuthenticated && (
              <div className="mt-5 border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                Sign in to add products to your cart.
              </div>
            )}

            {error && (
              <div className="mt-5 border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="mt-8 border border-slate-200 bg-white p-6">
                <p className="text-sm font-bold text-[#0B0B0B]">
                  Signed in as {user.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Your account is active. Continue to the catalog or sign out.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/products"
                    className="rounded-[10px] bg-[#D2B23E] px-5 py-2.5 text-xs font-semibold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white"
                  >
                    Open catalog
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-[10px] border border-slate-200 px-5 py-2.5 text-xs font-semibold text-[#0B0B0B] hover:bg-slate-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                  >
                    Mobile or email
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="9876543210 or shop@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Password
                    </label>
                    <Link
                      href="/about"
                      className="text-xs font-semibold text-[#D2B23E] hover:text-[#B89930]"
                    >
                      Need help?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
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
                  {submitting ? "Signing in…" : "Sign in"}
                </button>
              </form>
            )}

            <p className="mt-8 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">
              New chemist or hospital buyer?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#D2B23E] hover:text-[#B89930]"
              >
                Register pharmacy
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14 text-sm text-slate-500">
          Loading login…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
