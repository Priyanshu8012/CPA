"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import BrandLogo from "@/components/BrandLogo";
import GlobalSearch from "@/components/GlobalSearch";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";

interface NavItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Catalog", href: "/products" },
  { label: "About", href: "/about" },
  { label: "App", href: "/download-app" },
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
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const isActive = useCallback(
    (href: string) =>
      href === "/" ? pathname === "/" : pathname.startsWith(href),
    [pathname]
  );

  const updateIndicator = useCallback(() => {
    const activeIndex = NAV_LINKS.findIndex((item) => isActive(item.href));
    const el = activeIndex >= 0 ? linkRefs.current[activeIndex] : null;
    const nav = navRef.current;
    if (!el || !nav) {
      setIndicator((prev) => ({ ...prev, width: 0, ready: false }));
      return;
    }
    const navBox = nav.getBoundingClientRect();
    const linkBox = el.getBoundingClientRect();
    setIndicator({
      left: linkBox.left - navBox.left,
      width: linkBox.width,
      ready: true,
    });
  }, [isActive]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator, pathname]);

  useEffect(() => {
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  if (
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/90">
      <div className="border-b border-white/10 bg-[var(--brand-navy)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-x-5 gap-y-1 text-[11px] tracking-wide">
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 text-white/70 transition-colors duration-[var(--duration-fast)] hover:text-[var(--brand-accent)]"
            >
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 sm:inline">
                Order desk
              </span>
              <span className="font-medium text-white">{settings.phone}</span>
            </a>
            <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden />
            <a
              href={`mailto:${settings.email}`}
              className="hidden items-center gap-2 text-white/70 transition-colors duration-[var(--duration-fast)] hover:text-[var(--brand-accent)] md:inline-flex"
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                Email
              </span>
              <span className="truncate font-medium text-white">
                {settings.email}
              </span>
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-[11px]">
            <p className="hidden text-white/45 sm:block">
              Form 20B / 21B · Licensed wholesale
            </p>
            <p className="inline-flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                GSTIN
              </span>
              <span className="font-semibold tracking-[0.06em] text-[var(--brand-accent)]">
                {settings.gstin}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            ref={navRef}
            aria-label="Main navigation"
            className="relative hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((item, index) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={(node) => {
                    linkRefs.current[index] = node;
                  }}
                  className={`relative z-[1] text-[13px] font-semibold tracking-wide transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] ${
                    active
                      ? "text-[var(--brand-navy)]"
                      : "text-slate-500 hover:text-[var(--brand-navy)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-[1.05rem] h-[3px] rounded-full bg-[var(--brand-accent)] transition-[left,width,opacity] duration-[var(--duration-base)] ease-[var(--ease-out)]"
              style={{
                left: indicator.left,
                width: indicator.width,
                opacity: indicator.ready ? 1 : 0,
              }}
            />
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <GlobalSearch />
            {isAuthenticated && user ? (
              <>
                <span className="text-xs text-slate-500">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-[10px] border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[var(--brand-navy)] hover:bg-slate-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-2 text-[13px] font-semibold text-slate-600 hover:text-[var(--brand-navy)] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn-primary !px-4 !py-2 text-[13px]"
                >
                  Register
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Order cart (${displayCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand-accent)_35%,transparent)] bg-white p-1 transition-colors duration-[var(--duration-fast)] hover:border-[var(--brand-accent)]"
            >
              <Image
                src="/cart-icon.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              {displayCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand-accent)] px-1 text-[10px] font-bold text-[var(--brand-navy)]">
                  {displayCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Order cart (${displayCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand-accent)_35%,transparent)] bg-white p-1"
            >
              <Image
                src="/cart-icon.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              {displayCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand-accent)] px-1 text-[10px] font-bold text-[var(--brand-navy)]">
                  {displayCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-slate-200 text-slate-700"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-0 z-[90] lg:hidden ${
            mobileMenuOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
          }`}
        >
          <div
            onClick={() => setMobileMenuOpen(false)}
            className={`fixed inset-0 bg-[var(--brand-navy)]/50 transition-opacity duration-300 ${
              mobileMenuOpen ? "opacity-100" : "opacity-0"
            }`}
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={`fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white transition-transform duration-300 ease-out ${
              mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo compact />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 text-[var(--brand-navy)]"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-1 flex-col gap-1 p-4">
              {[...NAV_LINKS, { label: "Track orders", href: "/orders" }].map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-[10px] border-l-2 px-3.5 py-3 text-sm font-semibold transition-all duration-[var(--duration-base)] ease-[var(--ease-out)] ${
                      active
                        ? "border-[var(--brand-accent)] bg-[color-mix(in_srgb,var(--brand-accent)_15%,transparent)] text-[var(--brand-navy)]"
                        : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[var(--brand-navy)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500">
                <p className="font-semibold text-[var(--brand-navy)]">Order desk</p>
                <p className="mt-1">{settings.phone}</p>
                <p className="mt-1">GSTIN {settings.gstin}</p>
              </div>

              <div className="mt-auto flex items-center gap-2 border-t border-slate-200 pt-4">
                {isAuthenticated && user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="btn-secondary flex-1 !py-2.5"
                  >
                    Logout
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-secondary flex-1 !py-2.5"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary flex-1 !py-2.5"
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
