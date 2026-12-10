"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PHARMA_PARTNERS, type PharmaPartner } from "@/data/partners";

function PartnerLogo({ partner }: { partner: PharmaPartner }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      href={`/products?manufacturer=${encodeURIComponent(partner.name)}`}
      title={partner.name}
      className="group flex h-16 w-[140px] shrink-0 items-center justify-center border border-[var(--border)] bg-white px-3 transition-colors duration-[var(--duration-fast)] hover:border-[var(--brand-accent)] sm:w-[160px]"
    >
      {partner.logoUrl && !imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={partner.logoUrl}
          alt={partner.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="max-h-9 max-w-full object-contain grayscale opacity-70 transition duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:grayscale-0 group-hover:opacity-100"
        />
      ) : (
        <span className="text-center text-[10px] font-bold uppercase tracking-wide text-slate-500 transition-colors duration-[var(--duration-fast)] group-hover:text-[var(--brand-navy)]">
          {partner.name}
        </span>
      )}
    </Link>
  );
}

export default function PharmaceuticalPartners() {
  const [partners, setPartners] = useState<PharmaPartner[]>(PHARMA_PARTNERS);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/partners")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            partners?: {
              id: number;
              name: string;
              logo_url: string | null;
              bg_color?: string | null;
              is_active: number;
            }[];
          } | null
        ) => {
          if (!active || !data?.partners) return;
          const activeList = data.partners
            .filter((p) => p.is_active === 1)
            .map((p) => ({
              id: p.id,
              name: p.name,
              logoUrl: p.logo_url ?? undefined,
              bgColor: p.bg_color ?? undefined,
            }));
          if (activeList.length > 0) {
            setPartners(activeList);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter((p) => p.name.toLowerCase().includes(q));
  }, [search, partners]);

  const marqueePartners = partners.slice(0, Math.min(partners.length, 24));
  const marqueeLoop = [...marqueePartners, ...marqueePartners];

  return (
    <section className="border-t border-slate-200 bg-[var(--background)] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Partners</p>
            <h2 className="section-title">
              Manufacturer partners
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {partners.length}+ authorised brands for wholesale supply.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value.trim()) setShowAll(true);
            }}
            placeholder="Find a brand…"
            className="input-field !mt-0 w-full sm:w-56"
          />
        </div>
      </div>

      {/* Quiet marquee when not searching */}
      {!showAll && search.trim() === "" && marqueePartners.length > 0 && (
        <div className="relative mt-10 overflow-hidden border-y border-slate-200 bg-white">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
          <div className="partner-marquee-track flex w-max gap-3 py-5 pl-3">
            {marqueeLoop.map((partner, idx) => (
              <PartnerLogo key={`${partner.id}-${idx}`} partner={partner} />
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(showAll || search.trim() !== "") && (
          <>
            {filteredPartners.length === 0 ? (
              <p className="mt-8 text-sm text-slate-500">
                No brand matched “{search}”.
              </p>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {filteredPartners.map((partner) => (
                  <PartnerLogo key={partner.id} partner={partner} />
                ))}
              </div>
            )}
          </>
        )}

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setShowAll((prev) => !prev);
              if (showAll) setSearch("");
            }}
            className="link-brand text-sm"
          >
            {showAll
              ? "Show logo strip"
              : `View all ${partners.length} partners`}
          </button>
        </div>
      </div>
    </section>
  );
}
