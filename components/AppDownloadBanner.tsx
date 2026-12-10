"use client";

import Image from "next/image";
import Link from "next/link";
import { BrandEmblem } from "@/components/BrandLogo";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const PREVIEW_ITEMS = [
  {
    name: "AMOXYCLAV 625 DUO",
    mfr: "Cipla Ltd.",
    pack: "10×10 Tabs",
    boxPrice: "₹1,585",
    stripPrice: "Strip ₹158.50",
    image: "/images/products/tablets.jpg",
  },
  {
    name: "ASCORIL LS SYRUP",
    mfr: "Glenmark",
    pack: "100 ml",
    boxPrice: "₹915",
    stripPrice: "Unit ₹91.50",
    image: "/images/products/syrup.jpg",
  },
  {
    name: "MONOCEF 1G INJ",
    mfr: "Aristo Pharma",
    pack: "1 Vial + WFI",
    boxPrice: "₹468",
    stripPrice: "Vial ₹46.80",
    image: "/images/products/injection.jpg",
  },
  {
    name: "DOLO 650 TABLET",
    mfr: "Micro Labs",
    pack: "15 Tabs",
    boxPrice: "₹242",
    stripPrice: "Strip ₹24.20",
    image: "/images/products/tablets.jpg",
  },
];

const CAPABILITY_CHIPS = [
  "Live strip & box PTR",
  "Salt & brand search",
  "Bulk cart checkout",
  "Order status tracking",
];

interface AppDownloadBannerProps {
  /** `page` = dedicated download page hero; default = homepage teaser */
  variant?: "home" | "page";
}

export default function AppDownloadBanner({
  variant = "home",
}: AppDownloadBannerProps) {
  const settings = useSiteSettings();
  const isPage = variant === "page";

  return (
    <section
      id={isPage ? "download" : undefined}
      className={
        isPage
          ? "bg-[var(--background)]"
          : "border-t border-slate-200 bg-white"
      }
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {!isPage && (
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Retailer app · {settings.app_version}
              </p>
            )}
            <h2
              className={`font-extrabold tracking-[-0.03em] text-[#0B0B0B] ${
                isPage
                  ? "text-3xl sm:text-4xl"
                  : "mt-2 text-2xl sm:text-3xl"
              }`}
            >
              {isPage
                ? "Download the Chitranshu Pharma retailer app"
                : settings.app_title}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {isPage
                ? "Install the Android APK, sign in with your registered pharmacy account, and start placing wholesale orders with live PTR — built for counters across Varanasi & Purvanchal."
                : settings.app_subtitle}
            </p>

            <ul className="mt-6 flex flex-wrap gap-2">
              {CAPABILITY_CHIPS.map((chip) => (
                <li
                  key={chip}
                  className="border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600"
                >
                  {chip}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              {isPage ? (
                <a
                  href="/apk/chitranshu-pharma.apk"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#D2B23E] px-6 py-3.5 text-sm font-semibold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors"
                >
                  Download Android APK
                </a>
              ) : (
                <Link
                  href="/download-app"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#D2B23E] px-5 py-3 text-sm font-semibold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors"
                >
                  Get the retailer app
                </Link>
              )}
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0B] transition-colors hover:border-slate-400"
              >
                Register pharmacy
              </Link>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Direct APK download · Google Play listing in progress ·{" "}
              {settings.app_version}
            </p>

            <p className="mt-4 max-w-xl text-xs leading-relaxed text-slate-500">
              For licensed retailers, medical stores and chemists only — not for
              patients or retail consumers.
            </p>
          </div>

          {/* Phone mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-[272px] sm:w-[300px]">
              {/* Side buttons */}
              <span
                aria-hidden
                className="absolute -left-[3px] top-[108px] z-20 h-7 w-[3px] rounded-l-sm bg-slate-500"
              />
              <span
                aria-hidden
                className="absolute -left-[3px] top-[148px] z-20 h-12 w-[3px] rounded-l-sm bg-slate-500"
              />
              <span
                aria-hidden
                className="absolute -left-[3px] top-[208px] z-20 h-12 w-[3px] rounded-l-sm bg-slate-500"
              />
              <span
                aria-hidden
                className="absolute -right-[3px] top-[160px] z-20 h-16 w-[3px] rounded-r-sm bg-slate-500"
              />

              {/* Outer chassis */}
              <div className="relative rounded-[2.6rem] bg-slate-800 p-[3px] shadow-[0_24px_48px_-20px_rgba(11,21,40,0.45)]">
                <div className="rounded-[2.45rem] bg-[#0a0e16] p-[9px]">
                  {/* Screen */}
                  <div className="relative flex min-h-[560px] flex-col overflow-hidden rounded-[2.05rem] bg-slate-50">
                    {/* Status bar */}
                    <div className="relative flex items-center justify-between bg-[#0B0B0B] px-5 pb-1.5 pt-3 text-white">
                      <span className="text-[10px] font-semibold tracking-tight">
                        9:41
                      </span>
                      {/* Punch-hole camera */}
                      <span
                        aria-hidden
                        className="absolute left-1/2 top-2.5 h-3 w-3 -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10"
                      />
                      <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-300">
                        <span>5G</span>
                        <span className="inline-flex h-2.5 w-4 items-center rounded-[2px] border border-slate-400 p-px">
                          <span className="h-full w-full rounded-[1px] bg-emerald-400" />
                        </span>
                      </div>
                    </div>

                    {/* App header */}
                    <div className="flex items-center justify-between bg-[#0B0B0B] px-4 pb-3 pt-1 text-white">
                      <div className="flex items-center gap-2">
                        <BrandEmblem className="h-5 w-auto" padded />
                        <div>
                          <div className="text-[11px] font-bold leading-none">
                            Chitranshu Pharma
                          </div>
                          <div className="mt-0.5 text-[9px] text-slate-400">
                            Wholesale catalog
                          </div>
                        </div>
                      </div>
                      <span className="text-[9px] font-semibold text-amber-300">
                        Live PTR
                      </span>
                    </div>

                    {/* Search */}
                    <div className="border-b border-slate-200 bg-white px-3 py-2.5">
                      <div className="flex items-center gap-2 rounded-[8px] border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] text-slate-400">
                        <svg
                          className="h-3 w-3 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden
                        >
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <span className="truncate">
                          Search medicine, salt, brand…
                        </span>
                      </div>
                    </div>

                    {/* Product list */}
                    <div className="flex-1 space-y-2 overflow-hidden p-3">
                      {PREVIEW_ITEMS.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center gap-2.5 border border-slate-200 bg-white p-2"
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden bg-slate-50">
                            <Image
                              src={item.image}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-contain p-0.5"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[10px] font-bold text-[#0B0B0B]">
                              {item.name}
                            </div>
                            <div className="text-[8.5px] text-slate-400">
                              {item.mfr} · {item.pack}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-[#0B0B0B]">
                                {item.boxPrice}
                              </span>
                              <span className="text-[8.5px] text-slate-400">
                                {item.stripPrice}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-[6px] bg-[#D2B23E] px-2 py-1 text-[8.5px] font-bold text-[#0B0B0B]">
                            Add
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom cart + nav */}
                    <div className="mt-auto">
                      <div className="mx-3 mb-2 flex items-center justify-between rounded-[8px] bg-[#0B0B0B] px-3 py-2 text-white">
                        <span className="text-[9.5px]">
                          <strong>1 item</strong>
                          <span className="text-slate-400"> · </span>
                          <strong className="text-amber-300">₹158.50</strong>
                        </span>
                        <span className="text-[9.5px] font-semibold text-amber-400">
                          View cart →
                        </span>
                      </div>

                      <div className="grid grid-cols-4 border-t border-slate-200 bg-white px-1 pb-2 pt-2 text-center text-[8px] font-semibold text-slate-400">
                        <div className="text-[#D2B23E]">Catalog</div>
                        <div>Cart</div>
                        <div>Orders</div>
                        <div>Profile</div>
                      </div>
                      {/* Home indicator */}
                      <div className="flex justify-center bg-white pb-2 pt-0.5">
                        <span className="h-1 w-24 rounded-full bg-slate-800/80" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
