"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import GlobalSearch from "@/components/GlobalSearch";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";

interface NavItem {
  label: string;
  href: string;
  isAppLink?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Products Catalog", href: "/products" },
  { label: "About & Contact", href: "/about" },
  { label: "Download App", href: "/download-app", isAppLink: true },

];

interface HeaderProps {
  cartCount?: number;
}

export default function Header({ cartCount }: HeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const settings = useSiteSettings();
  const displayCount = cartCount ?? totalItems;

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
      {/* Top Utility Bar */}
      <div className="bg-[#0B1528] text-white text-[11px] sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex w-full sm:w-auto flex-wrap items-center justify-between sm:justify-start gap-2 sm:gap-6">
            <a
              href={`tel:${settings.phone}`}
              className="flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
            >
              <svg
                className="h-3.5 w-3.5 text-pink-500 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
              </svg>
              <span>{settings.phone}</span>
            </a>

            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
            >
              <svg
                className="h-3.5 w-3.5 text-slate-300 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
              <span>{settings.email}</span>
            </a>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium">
            <span className="text-slate-200">GSTIN:</span>
            <span className="text-[#F59E0B] font-semibold tracking-wide">
              {settings.gstin}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-5 whitespace-nowrap"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${active
                    ? "text-[#0D9488] font-semibold"
                    : "text-slate-600 hover:text-[#0B1528]"
                    }`}
                >
                  {item.isAppLink && (
                    <svg
                      className="h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="6" y="2" width="12" height="20" rx="2" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <GlobalSearch />
            {isAuthenticated && user ? (
              <>
                <span className="text-xs font-semibold text-slate-600">
                  Hi, <strong className="text-[#0B1528]">{user.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0B1528] hover:bg-slate-100 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`text-sm font-semibold transition-colors ${isActive("/login")
                    ? "text-[#0D9488]"
                    : "text-[#0B1528] hover:text-[#0D9488]"
                    }`}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-[#0D9488] px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#0F766E] transition-colors"
                >
                  Register
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Order Cart (${displayCount} items)`}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white p-1 text-[#0B1528] shadow-xs hover:border-[#0D9488] hover:bg-teal-50 transition-all"
            >
              <Image
                src="/cart-icon.png"
                alt="Order Cart"
                width={38}
                height={38}
                className="h-9 w-9 object-contain scale-110"
              />
              {displayCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0D9488] px-1 text-[11px] font-bold text-white shadow-xs">
                  {displayCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Actions (Cart + Hamburger) */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Order Cart (${displayCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white p-1 text-[#0B1528] shadow-xs"
            >
              <Image
                src="/cart-icon.png"
                alt="Order Cart"
                width={34}
                height={34}
                className="h-8 w-8 object-contain scale-110"
              />
              {displayCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0D9488] px-1 text-[11px] font-bold text-white shadow-xs">
                  {displayCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Left-to-Right Slide-Over Drawer */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-0 z-[90] lg:hidden ${
            mobileMenuOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
          }`}
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className={`fixed inset-0 bg-[#0B1528]/60 backdrop-blur-xs transition-opacity duration-300 ${
              mobileMenuOpen ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Left-to-Right Drawer Panel */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={`fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
              mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5">
              <div onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0B1528] hover:border-[#0D9488] hover:bg-teal-50 hover:text-[#0D9488] transition-colors"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="11 17 6 12 11 7" />
                  <polyline points="18 17 13 12 18 7" />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-1 flex-col gap-1.5 overflow-y-auto bg-slate-50/60 p-4">
              <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu
              </p>
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-all ${active
                      ? "bg-white text-[#0D9488] font-bold shadow-xs ring-1 ring-[#0D9488]/25"
                      : "text-slate-700 font-medium hover:bg-white hover:shadow-2xs"
                      }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <Link
                href="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-all ${isActive("/orders")
                  ? "bg-white text-[#0D9488] font-bold shadow-xs ring-1 ring-[#0D9488]/25"
                  : "text-slate-700 font-medium hover:bg-white hover:shadow-2xs"
                  }`}
              >
                <span>Track Orders</span>
              </Link>

              <div className="mt-4 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-3.5 text-xs">
                <p className="font-bold text-[#0B1528]">Need Wholesale Help?</p>
                <p className="mt-0.5 text-slate-600">{settings.phone}</p>
                <p className="mt-1 inline-block rounded-md bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  GSTIN: {settings.gstin}
                </p>
              </div>

              <div className="mt-auto flex items-center gap-3 border-t border-slate-200 pt-4">
                {isAuthenticated && user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-lg border border-slate-300 py-2.5 text-center text-sm font-semibold text-[#0B1528] hover:bg-slate-50"
                  >
                    Logout ({user.name})
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-lg border border-slate-200 py-2.5 text-center text-sm font-semibold text-[#0B1528] hover:bg-slate-50"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-lg bg-[#0D9488] py-2.5 text-center text-sm font-semibold text-white hover:bg-[#0F766E]"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </aside>
        </div>
      </div>
    </header>
  );
}
