"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function Footer() {
  const pathname = usePathname();
  const settings = useSiteSettings();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#0B1528] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-400">
              Trusted B2B pharmaceutical distribution &amp; wholesale agency
              serving retail chemists, hospitals, and clinics with genuine
              medicines and GST-compliant billing.
            </p>
            <div className="inline-flex items-center gap-2 rounded-md bg-slate-800/80 px-3 py-1.5 text-xs">
              <span className="text-slate-400">GSTIN:</span>
              <span className="font-semibold text-[#F59E0B]">
                {settings.gstin}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-white transition-colors"
                >
                  Products Catalog
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About &amp; Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/download-app"
                  className="hover:text-white transition-colors"
                >
                  Download Retailer App
                </Link>
              </li>
            </ul>
          </div>

          {/* Retailer Portal */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Retailer Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/orders"
                  className="hover:text-white transition-colors"
                >
                  Track Orders
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-white transition-colors"
                >
                  Chemist Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-white transition-colors"
                >
                  New Retailer Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Tablets+%26+Capsules"
                  className="hover:text-white transition-colors"
                >
                  Tablets &amp; Capsules
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Injections"
                  className="hover:text-white transition-colors"
                >
                  Cold-Chain Injections
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Surgical+%26+Diagnostics"
                  className="hover:text-white transition-colors"
                >
                  Surgical &amp; Diagnostics
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <span className="block text-xs text-slate-400">Phone / Order Desk</span>
                <a
                  href={`tel:${settings.phone}`}
                  className="font-medium text-white hover:text-teal-300 transition-colors"
                >
                  {settings.phone}
                </a>
              </li>
              <li>
                <span className="block text-xs text-slate-400">Email</span>
                <a
                  href={`mailto:${settings.email}`}
                  className="font-medium text-white hover:text-teal-300 transition-colors"
                >
                  {settings.email}
                </a>
              </li>
              <li>
                <span className="block text-xs text-slate-400">
                  Office Address
                </span>
                <span className="text-slate-200">
                  {settings.address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; 2026 Chitranshu Pharmaceuticals. All rights reserved.
          </p>
          <p>For Licensed Chemists, Hospitals &amp; Healthcare Institutions</p>
        </div>
      </div>
    </footer>
  );
}
