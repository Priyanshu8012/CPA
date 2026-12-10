"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PHARMA_PARTNERS, type PharmaPartner } from "@/data/partners";

const INITIAL_VISIBLE_COUNT = 18;

function PartnerCard({ partner }: { partner: PharmaPartner }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Link
      href={`/products?manufacturer=${encodeURIComponent(partner.name)}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-all duration-200 hover:border-[#0D9488] hover:shadow-md"
    >
      <div
        className="flex h-20 w-full items-center justify-center rounded-lg border border-slate-100 p-2.5"
        style={{ backgroundColor: partner.bgColor || "#ffffff" }}
      >
        {partner.logoUrl && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={partner.logoUrl}
            alt={partner.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="max-h-14 max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="text-center text-xs font-bold uppercase tracking-wide text-[#0B1528] leading-snug">
            {partner.name}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
        <span className="truncate pr-2 text-[11px] font-semibold text-slate-700 group-hover:text-[#0B1528]">
          {partner.name}
        </span>
        <span className="shrink-0 text-[11px] font-semibold text-[#0D9488] group-hover:text-[#0F766E]">
          View &rsaquo;
        </span>
      </div>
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
      .catch(() => {
        // Fallback to static PHARMA_PARTNERS
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter((p) => p.name.toLowerCase().includes(q));
  }, [search, partners]);

  const visiblePartners =
    showAll || search.trim() !== ""
      ? filteredPartners
      : filteredPartners.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Quick Brand Search */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              {partners.length}+ Authorized Brands
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#0B1528] sm:text-3xl">
              Our Pharmaceutical Partners
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Supplying authentic formulations from India&apos;s leading
              manufacturers.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <svg
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search partner brand..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-[#0B1528] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>

        {/* Partners Grid */}
        {visiblePartners.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            No pharmaceutical partner matched &ldquo;{search}&rdquo;.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {visiblePartners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>
        )}

        {/* Show All / Collapse Button */}
        {search.trim() === "" &&
          filteredPartners.length > INITIAL_VISIBLE_COUNT && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-xs font-semibold text-[#0B1528] shadow-2xs hover:border-[#0D9488] hover:text-[#0D9488] transition-colors"
              >
                {showAll
                  ? "Show Fewer Partners ↑"
                  : `View All ${filteredPartners.length} Partners ↓`}
              </button>
            </div>
          )}
      </div>
    </section>
  );
}
