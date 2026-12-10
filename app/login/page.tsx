"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import BrandLogo from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/products";
  const reason = searchParams.get("reason");
  const settings = useSiteSettings();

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

  const inputClass = "input-field !py-3";

  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <div className="grid min-h-screen lg:grid-cols-12">
        <aside className="relative hidden overflow-hidden bg-[var(--brand-navy)] text-white lg:col-span-5 lg:flex lg:flex-col">
          <Image
            src="/images/hero-banner.jpg"
            alt=""
            fill
            priority
            sizes="42vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-[var(--brand-navy)]/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--brand-navy)] via-[var(--brand-navy)]/50 to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
            <BrandLogo variant="dark" />

            <div className="max-w-md">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-accent)]">
                Retailer portal
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] leading-tight xl:text-[2.5rem]">
                Wholesale ordering for chemists &amp; hospitals
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/70">
                Live PTR, authorised brand stock, and HSN-wise GST invoices —
                built for licensed pharmacy counters.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/10 pt-6 text-sm text-white/75">
                {[
                  "Genuine stock from WHO-GMP manufacturers",
                  "Same-day dispatch across Varanasi & Purvanchal",
                  "Cold-chain handling for critical formulations",
                ].map((line) => (
                  <li key={line} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-accent)]" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[11px] text-white/45">
              GSTIN{" "}
              <span className="font-semibold tracking-wide text-[var(--brand-accent)]">
                {settings.gstin}
              </span>
              <span className="mx-2 text-white/20">·</span>
              Form 20B / 21B wholesale
            </p>
          </div>
        </aside>

        <section className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:py-14">
          <div className="w-full max-w-[420px]">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-[var(--brand-navy)]"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[var(--brand-navy)] sm:text-3xl">
              Chemist login
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Access PTR rates, cart, and order tracking for your registered
              account.
            </p>

            {reason === "cart" && !isAuthenticated && (
              <div className="mt-5 border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 px-4 py-3 text-xs font-medium text-[var(--brand-navy)]">
                Sign in to add products to your cart.
              </div>
            )}

            {error && (
              <div className="mt-5 border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="mt-8 border border-[#e7e5e4] bg-white p-6">
                <p className="text-sm font-bold text-[var(--brand-navy)]">
                  Signed in as {user.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Your account is active. Continue to the catalog or sign out.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/products"
                    className="btn-primary !px-5 !py-2.5 text-xs"
                  >
                    Open catalog
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-[10px] border border-[#e7e5e4] px-5 py-2.5 text-xs font-semibold text-[var(--brand-navy)] hover:bg-white"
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
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500"
                    >
                      Password
                    </label>
                    <Link
                      href="/about"
                      className="text-xs font-semibold text-[var(--brand-accent)] hover:text-[var(--brand-navy)]"
                    >
                      Need help?
                    </Link>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className={`${inputClass} mt-0 pr-16`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[var(--brand-navy)]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full !py-3.5"
                >
                  {submitting ? "Signing in…" : "Sign in"}
                </button>
              </form>
            )}

            <p className="mt-8 border-t border-[#e7e5e4] pt-5 text-center text-sm text-slate-500">
              New chemist or hospital buyer?{" "}
              <Link
                href="/register"
                className="link-brand"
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
