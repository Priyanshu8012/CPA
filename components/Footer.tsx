"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function Footer() {
  const pathname = usePathname();
  const settings = useSiteSettings();

  if (
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  return (
    <footer className="bg-[var(--brand-navy)] text-slate-300">
      {/* Compliance strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium tracking-wide text-slate-400">
            Licensed pharmaceutical wholesale · Form 20B / 21B
          </p>
          <p className="text-slate-400">
            GSTIN{" "}
            <span className="font-semibold tracking-wider text-[var(--brand-highlight)]">
              {settings.gstin}
            </span>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              {settings.company_name} supplies authentic formulations to
              licensed chemists, hospitals, and clinics across Varanasi &amp;
              Purvanchal.
            </p>

            <div className="mt-6 space-y-3 text-sm">
              <a
                href={`tel:${settings.phone}`}
                className="block font-semibold text-white transition-colors duration-[var(--duration-fast)] hover:text-[var(--brand-accent)]"
              >
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="block break-all text-slate-300 transition-colors duration-[var(--duration-fast)] hover:text-white"
              >
                {settings.email}
              </a>
              <p className="max-w-xs leading-relaxed text-slate-400">
                {settings.address}
              </p>
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition-colors duration-[var(--duration-fast)] hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors duration-[var(--duration-fast)] hover:text-white"
                >
                  About the agency
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors duration-[var(--duration-fast)] hover:text-white"
                >
                  Contact desk
                </Link>
              </li>
              <li>
                <Link
                  href="/download-app"
                  className="transition-colors duration-[var(--duration-fast)] hover:text-white"
                >
                  Retailer app
                </Link>
              </li>
            </ul>
          </div>

          {/* Catalog */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Catalog
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/products"
                  className="transition-colors hover:text-white"
                >
                  Full product catalog
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Tablets+%26+Capsules"
                  className="transition-colors hover:text-white"
                >
                  Tablets &amp; capsules
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Injections"
                  className="transition-colors hover:text-white"
                >
                  Cold-chain injections
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Surgical+%26+Diagnostics"
                  className="transition-colors hover:text-white"
                >
                  Surgical &amp; diagnostics
                </Link>
              </li>
              <li>
                <Link
                  href="/salts"
                  className="transition-colors hover:text-white"
                >
                  Browse by salt
                </Link>
              </li>
            </ul>
          </div>

          {/* Retailers */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              For retailers
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-white"
                >
                  Chemist login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-white"
                >
                  New registration
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="transition-colors hover:text-white"
                >
                  Track orders
                </Link>
              </li>
              <li>
                <Link
                  href="/download-app"
                  className="transition-colors hover:text-white"
                >
                  Download Android APK
                </Link>
              </li>
            </ul>

            <div className="mt-6 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Order desk hours
              </p>
              <p className="mt-1.5 text-sm text-slate-200">
                Mon – Sat · 9:30 AM – 8:00 PM
              </p>
            </div>
          </div>
        </div>

        {/* Bottom legal bar */}
        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1 text-xs text-slate-500">
              <p className="font-medium text-slate-400">
                &copy; {new Date().getFullYear()} {settings.company_name}. All
                rights reserved.
              </p>
              <p>
                Supply restricted to licensed chemists, hospitals &amp;
                healthcare institutions. Not for patient retail sale.
              </p>
            </div>

            <dl className="grid gap-x-8 gap-y-2 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Wholesale licence</dt>
                <dd className="mt-0.5 font-medium text-slate-300">
                  Form 20B / 21B
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">GSTIN</dt>
                <dd className="mt-0.5 font-medium tracking-wide text-slate-300">
                  {settings.gstin}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </footer>
  );
}
