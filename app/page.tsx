import Image from "next/image";
import Link from "next/link";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import HeroSlider from "@/components/HeroSlider";
import PharmaceuticalPartners from "@/components/PharmaceuticalPartners";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS, type ProductCategory } from "@/data/products";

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
  const featuredProducts = PRODUCTS.filter((p) => p.featured);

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
      <section className="page-enter mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <p className="section-label">Catalog</p>
            <h2 className="section-title">
              Product categories
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Browse by dosage form for pharmacy and hospital replenishment.
            </p>
          </div>
          <Link href="/products" className="link-brand text-sm">
            Full catalog →
          </Link>
        </div>

        <ul className="mt-2 divide-y divide-[var(--border)]">
          {CATEGORIES.map((cat) => (
            <li key={cat.name}>
              <Link
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group flex items-center gap-4 py-5 transition-colors duration-[var(--duration-fast)] sm:gap-6"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius)] bg-slate-100 sm:h-16 sm:w-16">
                  <Image
                    src={CATEGORY_IMAGES[cat.name]}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain p-1.5 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-base font-bold tracking-tight text-[var(--brand-navy)] transition-colors duration-[var(--duration-fast)] group-hover:text-[var(--brand-accent)] sm:text-lg">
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
                <span className="hidden text-sm font-semibold text-slate-300 transition-colors duration-[var(--duration-fast)] group-hover:text-[var(--brand-accent)] sm:inline">
                  Browse →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      <section className="border-y border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label">Featured</p>
              <h2 className="section-title">
                High-demand stock
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Frequently ordered SKUs with clear PTR and pack details.
              </p>
            </div>
            <Link href="/products" className="link-brand text-sm">
              All products →
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <PharmaceuticalPartners />
      <AppDownloadBanner />
    </div>
  );
}
