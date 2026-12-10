import Image from "next/image";
import Link from "next/link";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import FeaturedProductsSection from "@/components/FeaturedProductsSection";
import HeroSlider from "@/components/HeroSlider";
import PharmaceuticalPartners from "@/components/PharmaceuticalPartners";
import { CATEGORIES, type ProductCategory } from "@/data/products";

const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  "Tablets & Capsules": "/images/products/tablets.jpg",
  "Syrups & Suspensions": "/images/products/syrup.jpg",
  Injections: "/images/products/injection.jpg",
  "Ointments & Creams": "/images/products/ointment.jpg",
  "Surgical & Diagnostics": "/images/products/diagnostics.jpg",
  "Ayurvedic & OTC": "/images/products/ayurvedic.jpg",
};

const TRUST_ITEMS = [
  "Genuine medicines · WHO-GMP manufacturers",
  "HSN-wise GST invoices",
  "Cold-chain for insulin & biologicals",
  "Same-day dispatch · Varanasi & Purvanchal",
];

export default function HomePage() {
  return (
    <div className="bg-[var(--background)]">
      <HeroSlider />

      {/* Institutional compliance line */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:px-6 lg:px-8">
          {TRUST_ITEMS.map((item, i) => (
            <p
              key={item}
              className={`text-[12px] font-medium tracking-wide text-slate-600 sm:text-[13px] ${
                i > 0 ? "sm:border-l sm:border-slate-200 sm:pl-6" : ""
              }`}
            >
              {item}
            </p>
          ))}
        </div>
      </section>

      {/* Catalog-style categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-[#0B1528] sm:text-3xl">
              Product categories
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Browse by dosage form for pharmacy and hospital replenishment.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors"
          >
            Full catalog →
          </Link>
        </div>

        <ul className="mt-2 divide-y divide-slate-200">
          {CATEGORIES.map((cat) => (
            <li key={cat.name}>
              <Link
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group flex items-center gap-4 py-5 transition-colors sm:gap-6"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[10px] bg-slate-100 sm:h-16 sm:w-16">
                  <Image
                    src={CATEGORY_IMAGES[cat.name]}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-base font-bold tracking-tight text-[#0B1528] group-hover:text-[#0D9488] transition-colors sm:text-lg">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-semibold text-slate-400">
                      {cat.countLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">
                    {cat.description}
                  </p>
                </div>
                <span className="hidden text-sm font-semibold text-slate-300 group-hover:text-[#0D9488] sm:inline transition-colors">
                  Browse →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FeaturedProductsSection />

      <PharmaceuticalPartners />
      <AppDownloadBanner />
    </div>
  );
}
