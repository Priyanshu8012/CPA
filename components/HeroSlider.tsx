"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PHARMA_PARTNERS } from "@/data/partners";

interface HeroSlide {
  image: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  shortLabel: string;
}

const SLIDES: HeroSlide[] = [
  {
    image: "/images/hero-banner.jpg",
    badge: "Authorized B2B Pharma Distributor \u2022 GSTIN: 09ABWPY2330C3ZA",
    titlePrefix: "Fast & Reliable ",
    titleHighlight: "Medicine Supply",
    titleSuffix: " for Chemists & Hospitals",
    description:
      "Chitranshu Pharmaceuticals delivers 100% genuine, batch-verified formulations from India's top 49+ pharma brands at competitive PTR rates.",
    primaryCta: { label: "Browse Products Catalog", href: "/products" },
    secondaryCta: { label: "Register as Retailer", href: "/register" },
    shortLabel: "Distribution Hub",
  },
  {
    image: "/images/hero-banner-2.jpg",
    badge: "Digital B2B Pharmacy Portal \u2022 Live PTR & Stock",
    titlePrefix: "Smart Wholesale ",
    titleHighlight: "Ordering",
    titleSuffix: " for Modern Medical Stores",
    description:
      "Search by salt composition, compare MRP vs PTR margins, and place bulk pharmacy orders in seconds with transparent HSN-wise GST billing.",
    primaryCta: { label: "Explore Catalog", href: "/products" },
    secondaryCta: { label: "Download Retailer App", href: "/download-app" },
    shortLabel: "Retailer Portal",
  },
  {
    image: "/images/hero-banner-3.jpg",
    badge: "WHO-GMP Quality Assured \u2022 Form 20B & 21B Verified",
    titlePrefix: "100% Genuine ",
    titleHighlight: "Formulations",
    titleSuffix: " from 49+ Leading Brands",
    description:
      "Direct stockist sourcing from Cipla, Lupin, Mankind, Micro Labs, Alkem, Glenmark & more \u2014 zero compromise on batch authenticity.",
    primaryCta: { label: "View All Brands", href: "/products" },
    secondaryCta: { label: "About Our Agency", href: "/about" },
    shortLabel: "Quality & Brands",
  },
  {
    image: "/images/hero-banner-4.jpg",
    badge: "Cold-Chain Logistics \u2022 2\u00B0C \u2013 8\u00B0C Monitored",
    titlePrefix: "Express ",
    titleHighlight: "Cold-Chain",
    titleSuffix: " & Same-Day Dispatch",
    description:
      "Dedicated temperature-controlled storage and rapid delivery for insulin, critical-care vials, and daily pharmacy replenishment.",
    primaryCta: { label: "Shop Injections", href: "/products?category=Injections" },
    secondaryCta: { label: "Bulk Inquiry", href: "/about" },
    shortLabel: "Cold-Chain",
  },
  {
    image: "/images/hero-banner-5.jpg",
    badge: "Hospital & Institutional Supply \u2022 High Margins",
    titlePrefix: "Surgical, ",
    titleHighlight: "Diagnostics",
    titleSuffix: " & Critical Care Range",
    description:
      "Complete inventory of glucometers, test strips, sterile vials, ointments, and OTC wellness products at unbeatable wholesale prices.",
    primaryCta: {
      label: "Surgical & Diagnostics",
      href: "/products?category=Surgical+%26+Diagnostics",
    },
    secondaryCta: { label: "Chemist Login", href: "/login" },
    shortLabel: "Hospital Supply",
  },
];

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>(SLIDES);
  const [partnerCount, setPartnerCount] = useState<number>(PHARMA_PARTNERS.length);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/partners")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { partners?: { is_active?: number }[] } | null) => {
        if (!active || !data?.partners) return;
        const count = data.partners.filter((p) => p.is_active !== 0).length;
        if (count > 0) setPartnerCount(count);
      })
      .catch(() => {});
    fetch("/api/banners")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            banners?: {
              image: string;
              badge: string;
              title_prefix: string;
              title_highlight: string;
              title_suffix: string;
              description: string;
              primary_cta_label: string;
              primary_cta_href: string;
              secondary_cta_label: string;
              secondary_cta_href: string;
              short_label: string;
              is_active: number;
            }[];
          } | null
        ) => {
          if (!active || !data?.banners) return;
          const activeBanners = data.banners
            .filter((b) => b.is_active === 1)
            .map((b) => ({
              image: b.image,
              badge: b.badge,
              titlePrefix: b.title_prefix,
              titleHighlight: b.title_highlight,
              titleSuffix: b.title_suffix,
              description: b.description,
              primaryCta: {
                label: b.primary_cta_label,
                href: b.primary_cta_href,
              },
              secondaryCta: {
                label: b.secondary_cta_label,
                href: b.secondary_cta_href,
              },
              shortLabel: b.short_label,
            }));
          if (activeBanners.length > 0) {
            setSlides(activeBanners);
          }
        }
      )
      .catch(() => {
        // Fallback to static SLIDES
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const current = slides[activeIndex % slides.length] ?? slides[0];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[540px] sm:min-h-[600px] lg:min-h-[calc(100vh-100px)] w-full flex-col justify-between overflow-hidden bg-[#0B1528] text-white"
    >
      {/* Background Slides */}
      {slides.map((slide, idx) => (
        <div
          key={slide.image}
          aria-hidden={idx !== activeIndex}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Image
            src={slide.image}
            alt={slide.shortLabel}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center opacity-90"
          />
          {/* Left-focused gradient so right side of photo stays bright & vivid */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528]/95 via-[#0B1528]/65 to-[#0B1528]/15" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B1528]/90 to-transparent" />
        </div>
      ))}

      {/* Left / Right Arrow Buttons */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0B1528]/60 text-white backdrop-blur-md hover:bg-[#0D9488] hover:border-[#0D9488] transition-all sm:flex"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0B1528]/60 text-white backdrop-blur-md hover:bg-[#0D9488] hover:border-[#0D9488] transition-all sm:flex"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Main Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-12 sm:px-12 sm:py-16 lg:px-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1528]/80 px-3 py-1 text-[11px] sm:px-4 sm:py-1.5 sm:text-xs font-semibold text-teal-200 backdrop-blur-sm">
            {current.badge}
          </span>

          <h1 className="mt-4 sm:mt-5 text-2xl font-bold tracking-tight sm:text-4xl lg:text-[54px] leading-[1.15]">
            {current.titlePrefix}
            <span className="text-teal-400">{current.titleHighlight}</span>
            {current.titleSuffix}
          </h1>

          <p className="mt-4 sm:mt-5 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base lg:text-lg">
            {current.description}
          </p>

          <div className="mt-6 sm:mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              href={current.primaryCta.href}
              className="rounded-lg bg-[#0D9488] px-3.5 py-2.5 text-center text-xs font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors sm:px-7 sm:py-3.5 sm:text-sm"
            >
              {current.primaryCta.label}
            </Link>
            <Link
              href={current.secondaryCta.href}
              className="rounded-lg border border-white/30 bg-white/10 px-3.5 py-2.5 text-center text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors sm:px-7 sm:py-3.5 sm:text-sm"
            >
              {current.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Slide Selector + Compact Stats Strip */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-12 lg:px-16">
        <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-center lg:justify-between">
          {/* 5 Slide Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
            {slides.map((slide, idx) => (
              <button
                key={slide.shortLabel}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  idx === activeIndex
                    ? "bg-[#0D9488] text-white shadow-sm"
                    : "bg-white/10 text-slate-200 backdrop-blur-sm hover:bg-white/20"
                }`}
              >
                0{idx + 1}. {slide.shortLabel}
              </button>
            ))}
          </div>

          {/* Quick Trust Stats */}
          <div className="hidden sm:flex items-center gap-6 text-xs font-medium text-slate-200">
            <span>
              <strong className="text-teal-400 text-sm">{partnerCount}+</strong> Pharma
              Brands
            </span>
            <span>
              <strong className="text-amber-400 text-sm">1,200+</strong> Active
              SKUs
            </span>
            <span>
              <strong className="text-emerald-400 text-sm">100%</strong> GST
              Billing
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
