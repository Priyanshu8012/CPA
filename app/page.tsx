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

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.featured);

  return (
    <div className="bg-slate-50">
      {/* Full-Screen 5-Banner Hero Carousel */}
      <HeroSlider />

      {/* Trust & Compliance Strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              title: "100% Genuine Medicines",
              desc: "Direct sourcing from top WHO-GMP certified pharma companies.",
              icon: "/images/trust/genuine.png",
            },
            {
              title: "100% GST Billing",
              desc: "Proper HSN-wise GST invoices for seamless input tax credit.",
              icon: "/images/trust/gst.png",
            },
            {
              title: "Cold-Chain Handling",
              desc: "Temperature-controlled storage for insulin & biologicals.",
              icon: "/images/trust/cold-chain.png",
            },
            {
              title: "Same-Day Dispatch",
              desc: "Rapid order fulfillment across retail pharmacies & clinics.",
              icon: "/images/trust/dispatch.png",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition-all hover:border-teal-200 hover:bg-white hover:shadow-xs"
            >
              <div className="relative h-14 w-14 shrink-0">
                <Image
                  src={item.icon}
                  alt={item.title}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0B1528]">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Categories Grid with Studio Thumbnails */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              Wholesale Categories
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#0B1528] sm:text-3xl">
              Explore Product Categories
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
          >
            View Full Catalog &rarr;
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                <Image
                  src={CATEGORY_IMAGES[cat.name]}
                  alt={cat.name}
                  fill
                  sizes="80px"
                  className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-[#0B1528] group-hover:text-[#0D9488] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
                    {cat.countLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {cat.description}
                </p>
                <span className="mt-2 inline-block text-xs font-semibold text-[#0D9488]">
                  Browse &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Medicines */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                High-Demand Stock
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#0B1528] sm:text-3xl">
                Featured Medicines &amp; Best Sellers
              </h2>
            </div>
            <Link
              href="/products"
              className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-[#0D9488] hover:bg-teal-100 transition-colors"
            >
              View All Products &rarr;
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Our Pharmaceutical Partners */}
      <PharmaceuticalPartners />

      {/* Download CPA App Section Above Footer */}
      <AppDownloadBanner />
    </div>
  );
}
