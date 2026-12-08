"use client";

import Image from "next/image";
import Link from "next/link";
import { BrandEmblem } from "@/components/BrandLogo";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const PREVIEW_ITEMS = [
  {
    name: "AMOXYCLAV 625 DUO",
    mfr: "Cipla Ltd.",
    pack: "10x10 Tabs",
    boxPrice: "\u20B91,585",
    stripPrice: "Strip: \u20B9158.50",
    margin: "29%",
    image: "/images/products/tablets.jpg",
  },
  {
    name: "ASCORIL LS SYRUP",
    mfr: "Glenmark",
    pack: "100 ml Bottle",
    boxPrice: "\u20B9915",
    stripPrice: "Unit: \u20B991.50",
    margin: "28%",
    image: "/images/products/syrup.jpg",
  },
  {
    name: "MONOCEF 1G INJ",
    mfr: "Aristo Pharma",
    pack: "1 Vial + WFI",
    boxPrice: "\u20B9468",
    stripPrice: "Vial: \u20B946.80",
    margin: "32%",
    image: "/images/products/injection.jpg",
  },
  {
    name: "DOLO 650 TABLET",
    mfr: "Micro Labs",
    pack: "15 Tabs",
    boxPrice: "\u20B9242",
    stripPrice: "Strip: \u20B924.20",
    margin: "28%",
    image: "/images/products/tablets.jpg",
  },
];

export default function AppDownloadBanner() {
  const settings = useSiteSettings();
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-teal-50/60 p-6 shadow-sm sm:p-10 lg:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-[#0D9488]">
              <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
              CPA Android App &bull; {settings.app_version}
            </span>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0B1528] sm:text-4xl leading-tight">
              {settings.app_title}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {settings.app_subtitle}
            </p>

            {/* Download Buttons */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/download-app"
                className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3.5 rounded-2xl bg-[#0D9488] px-5 py-3.5 text-white shadow-sm hover:bg-[#0F766E] transition-colors"
              >
                <svg
                  className="h-7 w-7 shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 00-.83.22l-1.88 3.24a11.43 11.43 0 00-8.94 0L5.65 5.67a.643.643 0 00-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 001 18h22a10.78 10.78 0 00-5.4-8.52zM7 15.25a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5zm10 0a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
                </svg>
                <div className="text-left">
                  <div className="text-sm font-bold leading-tight">
                    Download Android APK
                  </div>
                  <div className="mt-0.5 text-[11px] text-teal-100">
                    v1.0.0 &bull; ~55 MB &bull; Direct Safe Download
                  </div>
                </div>
                <svg
                  className="ml-1 h-5 w-5 shrink-0 text-teal-100"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </Link>

              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-2xs">
                <svg
                  className="h-5 w-5 text-slate-700"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M3.61 1.814L13.793 12 3.61 22.186a1.5 1.5 0 01-.61-1.208V3.022c0-.49.235-.95.61-1.208zm11.24 11.242l2.742 2.743-9.84 5.622 7.098-8.365zm3.78-1.663l2.495 1.425c.78.446.78 1.57 0 2.016l-2.495 1.425-3.046-3.046 3.046-1.82zM7.752 2.58l9.84 5.622-2.742 2.743-7.098-8.365z" />
                </svg>
                <span className="text-sm font-semibold text-[#0B1528]">
                  Google Play
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                  Coming Soon
                </span>
              </div>
            </div>

            {/* Retailer Notice Box */}
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-50 text-xs font-bold text-[#0D9488] ring-1 ring-teal-200">
                i
              </div>
              <div className="text-xs leading-relaxed text-slate-600">
                <strong className="block text-[#0B1528]">
                  Notice for Retailers &amp; Download Status:
                </strong>
                This application is strictly for{" "}
                <strong className="text-[#0B1528]">
                  licensed Retailers, Medical Stores &amp; Chemists
                </strong>{" "}
                (not for individual patients or direct retail consumers). It is{" "}
                <strong className="text-[#0B1528]">
                  100% safe &amp; verified
                </strong>{" "}
                to download directly from here while our official Google Play
                Store listing is underway.
              </div>
            </div>
          </div>

          {/* Right iPhone Pro Mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px]">
              {/* Side Hardware Buttons */}
              <span
                aria-hidden="true"
                className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l-sm bg-slate-600"
              />
              <span
                aria-hidden="true"
                className="absolute -left-[3px] top-40 h-12 w-[3px] rounded-l-sm bg-slate-600"
              />
              <span
                aria-hidden="true"
                className="absolute -left-[3px] top-56 h-12 w-[3px] rounded-l-sm bg-slate-600"
              />
              <span
                aria-hidden="true"
                className="absolute -right-[3px] top-40 h-16 w-[3px] rounded-r-sm bg-slate-600"
              />

              {/* Titanium Outer Rim */}
              <div className="rounded-[3.1rem] bg-gradient-to-b from-slate-600 via-slate-800 to-slate-700 p-[3px] shadow-[0_28px_65px_-15px_rgba(11,21,40,0.48)]">
                {/* Glossy Black Bezel */}
                <div className="rounded-[2.95rem] bg-[#080C14] p-[8px]">
                  {/* iPhone Screen (Taller Pro Proportions) */}
                  <div className="flex min-h-[600px] flex-col justify-between overflow-hidden rounded-[2.45rem] bg-slate-50">
                    <div>
                      {/* iOS Status Bar + Dynamic Island */}
                      <div className="flex items-center justify-between bg-[#0B1528] px-5 pt-3 pb-2 text-white">
                        <span className="text-[10px] font-bold tracking-tight">
                          9:41
                        </span>

                        {/* Dynamic Island */}
                        <div className="flex h-5 w-22 items-center justify-end rounded-full bg-black px-2 ring-1 ring-white/10">
                          <span className="h-2 w-2 rounded-full bg-[#111C33] ring-1 ring-teal-400/30" />
                        </div>

                        {/* Signal & Battery */}
                        <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-200">
                          <span>5G</span>
                          <span className="inline-flex h-2.5 w-4 items-center rounded-[3px] border border-slate-300 p-[1px]">
                            <span className="h-full w-full rounded-[1px] bg-emerald-400" />
                          </span>
                        </div>
                      </div>

                      {/* App Header */}
                      <div className="flex items-center justify-between bg-[#0B1528] px-4 pb-3 pt-1 text-white">
                        <div className="flex items-center gap-2">
                          <BrandEmblem
                            className="h-5 w-auto"
                            padded
                          />
                          <div>
                            <div className="text-[11px] font-bold leading-none">
                              Chitranshu Pharma
                            </div>
                            <div className="mt-0.5 text-[9px] text-slate-300">
                              Varanasi &bull; B2B Wholesale
                            </div>
                          </div>
                        </div>
                        <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[9px] font-semibold text-teal-300 ring-1 ring-teal-400/30">
                          Live PTR
                        </span>
                      </div>

                      {/* In-App Scheme Banner */}
                      <div className="mx-3 mt-2.5 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] px-3 py-2 text-white shadow-2xs">
                        <div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-teal-100">
                            Today&apos;s Chemist Offer
                          </div>
                          <div className="text-[10.5px] font-bold">
                            Extra 5% Margin on 10+ Box Orders
                          </div>
                        </div>
                        <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[8.5px] font-bold">
                          GST Bill
                        </span>
                      </div>

                      {/* App Search + Brand Pills */}
                      <div className="border-b border-slate-100 bg-white/70 px-3 py-2.5">
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] text-slate-400">
                          <svg
                            className="h-3 w-3 shrink-0 text-slate-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                          <span className="truncate">
                            Search medicine, salt/composition...
                          </span>
                        </div>
                        <div className="mt-2 flex gap-1.5 overflow-hidden">
                          <span className="shrink-0 rounded-lg bg-[#0B1528] px-2.5 py-1 text-[9px] font-bold text-white">
                            All Brands
                          </span>
                          <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-600">
                            Cipla
                          </span>
                          <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-600">
                            Alniche
                          </span>
                          <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[9px] font-semibold text-slate-600">
                            Mankind
                          </span>
                        </div>
                      </div>

                      {/* Product Rows */}
                      <div className="space-y-2 p-3">
                        {PREVIEW_ITEMS.map((item) => (
                          <div
                            key={item.name}
                            className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-2 shadow-2xs"
                          >
                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="44px"
                                className="object-contain p-0.5"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate text-[10px] font-bold text-[#0B1528]">
                                  {item.name}
                                </span>
                                <span className="shrink-0 text-[8px] font-bold text-amber-600">
                                  {item.margin} Off
                                </span>
                              </div>
                              <div className="text-[8.5px] text-slate-400">
                                {item.mfr} &bull; {item.pack}
                              </div>
                              <div className="mt-1 flex items-center gap-1.5 whitespace-nowrap">
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-700">
                                  Box: {item.boxPrice}
                                </span>
                                <span className="text-[8.5px] font-medium text-slate-500">
                                  {item.stripPrice}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-lg bg-[#0D9488] px-2 py-1 text-[8.5px] font-bold text-white">
                              + Add
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Floating Mini Cart Bar + iOS Tab Bar */}
                    <div>
                      <div className="mx-3 mb-2 flex items-center justify-between rounded-xl bg-[#0B1528] px-3 py-2 text-white shadow-md">
                        <div className="text-[9.5px]">
                          <span className="font-bold">1 Item</span>{" "}
                          <span className="text-slate-300">&bull;</span>{" "}
                          <span className="font-bold text-teal-300">
                            &#8377;158.50
                          </span>
                        </div>
                        <span className="text-[9.5px] font-bold text-amber-400">
                          View Cart &rsaquo;
                        </span>
                      </div>

                      <div className="border-t border-slate-200 bg-white pt-2 pb-1.5">
                        <div className="grid grid-cols-4 text-center text-[8.5px] font-semibold text-slate-500">
                          <div className="flex flex-col items-center gap-0.5 font-bold text-[#0D9488]">
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                            >
                              <rect x="3" y="3" width="7" height="7" />
                              <rect x="14" y="3" width="7" height="7" />
                              <rect x="3" y="14" width="7" height="7" />
                              <rect x="14" y="14" width="7" height="7" />
                            </svg>
                            <span>Catalog</span>
                          </div>
                          <div className="flex flex-col items-center gap-0.5">
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                              <line x1="3" y1="6" x2="21" y2="6" />
                            </svg>
                            <span>Cart (1)</span>
                          </div>
                          <div className="flex flex-col items-center gap-0.5">
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                            <span>Orders</span>
                          </div>
                          <div className="flex flex-col items-center gap-0.5">
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Profile</span>
                          </div>
                        </div>
                        <div className="mx-auto mt-2 h-1 w-24 rounded-full bg-slate-900/80" />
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
