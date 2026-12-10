"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";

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
    badge: "",
    titlePrefix: "Wholesale medicine supply for ",
    titleHighlight: "chemists & hospitals",
    titleSuffix: "",
    description:
      "Genuine stock from authorised manufacturers. Live PTR, HSN-wise GST invoices, dispatch from Varanasi.",
    primaryCta: { label: "Browse catalog", href: "/products" },
    secondaryCta: { label: "Register as retailer", href: "/register" },
    shortLabel: "Distribution",
  },
  {
    image: "/images/hero-banner-2.jpg",
    badge: "",
    titlePrefix: "Order by salt, brand, or pack — ",
    titleHighlight: "clear PTR every time",
    titleSuffix: "",
    description:
      "Search composition, compare MRP vs PTR, and place bulk orders with transparent billing.",
    primaryCta: { label: "Open catalog", href: "/products" },
    secondaryCta: { label: "Download app", href: "/download-app" },
    shortLabel: "Ordering",
  },
  {
    image: "/images/hero-banner-3.jpg",
    badge: "",
    titlePrefix: "Stock from ",
    titleHighlight: "leading Indian pharma brands",
    titleSuffix: "",
    description:
      "Direct stockist sourcing with batch authenticity — Cipla, Lupin, Mankind, Alkem, Glenmark and more.",
    primaryCta: { label: "View brands", href: "/products" },
    secondaryCta: { label: "About the agency", href: "/about" },
    shortLabel: "Brands",
  },
  {
    image: "/images/hero-banner-4.jpg",
    badge: "",
    titlePrefix: "Cold-chain handling with ",
    titleHighlight: "same-day dispatch",
    titleSuffix: "",
    description:
      "Temperature-controlled storage for insulin and critical vials. Reliable replenishment for pharmacy counters.",
    primaryCta: { label: "Shop injections", href: "/products?category=Injections" },
    secondaryCta: { label: "Bulk inquiry", href: "/about" },
    shortLabel: "Cold-chain",
  },
  {
    image: "/images/hero-banner-5.jpg",
    badge: "",
    titlePrefix: "Surgical, diagnostics & ",
    titleHighlight: "critical-care range",
    titleSuffix: "",
    description:
      "Glucometers, strips, sterile vials, ointments and OTC — wholesale rates for institutional and retail buyers.",
    primaryCta: {
      label: "Surgical & diagnostics",
      href: "/products?category=Surgical+%26+Diagnostics",
    },
    secondaryCta: { label: "Chemist login", href: "/login" },
    shortLabel: "Hospital",
  },
];

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>(SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[activeIndex % slides.length] ?? slides[0];
  if (!current) return null;

  const headline = `${current.titlePrefix}${current.titleHighlight}${current.titleSuffix}`;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[min(92vh,760px)] w-full flex-col justify-end overflow-hidden bg-[var(--brand-navy)] text-white"
    >
      {slides.map((slide, idx) => (
        <div
          key={`${slide.image}-${idx}`}
          aria-hidden={idx !== activeIndex}
          className={`absolute inset-0 transition-opacity duration-[900ms] ease-[var(--ease-out)] ${
            idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Image
            src={slide.image}
            alt=""
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[var(--brand-navy)]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--brand-navy)]/92 via-[var(--brand-navy)]/55 to-[var(--brand-navy)]/20" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[var(--brand-navy)] to-transparent" />
        </div>
      ))}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-24 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
        <BrandLogo variant="dark" hero />

        <h1 className="mt-8 max-w-3xl text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-4xl lg:text-[2.75rem]">
          {headline}
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
          {current.description}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href={current.primaryCta.href} className="btn-primary !px-6">
            {current.primaryCta.label}
          </Link>
          <Link
            href={current.secondaryCta.href}
            className="inline-flex items-center justify-center rounded-[var(--radius)] border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors duration-[var(--duration-fast)] hover:bg-white/10"
          >
            {current.secondaryCta.label}
          </Link>
        </div>

        {slides.length > 1 && (
          <div className="mt-10 flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {slides.map((slide, idx) => (
              <button
                key={`${slide.shortLabel}-${idx}`}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Slide ${idx + 1}: ${slide.shortLabel}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-[var(--duration-base)] ease-[var(--ease-out)] ${
                  idx === activeIndex
                    ? "w-8 bg-[var(--brand-accent)]"
                    : "w-1.5 bg-white/35 hover:bg-white/55"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
