import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductImageZoom from "@/components/ProductImageZoom";
import { PRODUCTS } from "@/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    notFound();
  }

  const savings = product.mrp - product.ptr;
  const marginPercent = Math.round((savings / product.mrp) * 100);
  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  return (
    <div className="bg-slate-50">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-[#1B7A4E]">
              Home
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-[#1B7A4E]">
              Products Catalog
            </Link>
            <span>/</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#1B7A4E]"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#14231A]">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
          {/* Left Image Column */}
          <div className="lg:col-span-5">
            <ProductImageZoom
              src={product.image}
              alt={`${product.name} - ${product.packSize}`}
              marginPercent={marginPercent}
              inStock={product.inStock}
            />

            {/* B2B Assurance Badges */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              {[
                { label: "100% Genuine", sub: "Direct Stockist" },
                { label: "GST Invoice", sub: `HSN ${product.hsnCode}` },
                { label: "Batch Verified", sub: `Exp ${product.expiryDate}` },
              ].map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl border border-slate-200/80 bg-slate-50 px-2 py-2.5"
                >
                  <div className="text-xs font-bold text-[#14231A]">
                    {b.label}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-slate-500">
                    {b.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Info & Ordering Column */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/products?category=${encodeURIComponent(
                  product.category
                )}`}
                className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#1B7A4E] hover:bg-emerald-100"
              >
                {product.category}
              </Link>
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  product.prescriptionRequired
                    ? "bg-yellow-50 text-[#A68B3D] ring-1 ring-yellow-200"
                    : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                }`}
              >
                {product.prescriptionRequired
                  ? "Schedule H / Rx Only"
                  : "OTC / General"}
              </span>
              {product.schemeOffer && (
                <span className="rounded-md bg-[#14231A] px-2.5 py-1 text-xs font-semibold text-yellow-300">
                  {product.schemeOffer}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-[#14231A] sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-600">
              Composition / Salt:{" "}
              <span className="text-[#14231A] font-semibold">
                {product.composition}
              </span>
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-600">
              <span>
                Manufacturer:{" "}
                <Link
                  href={`/products?manufacturer=${encodeURIComponent(
                    product.manufacturer
                  )}`}
                  className="font-semibold text-[#1B7A4E] hover:underline"
                >
                  {product.manufacturer}
                </Link>
              </span>
              <span>
                Pack Size:{" "}
                <strong className="text-[#14231A]">{product.packSize}</strong>
              </span>
            </div>

            {/* Wholesale PTR Pricing Card */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Price to Retailer (PTR)
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-3">
                    <span className="text-3xl font-extrabold text-[#14231A]">
                      &#8377;{product.ptr.toFixed(2)}
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      MRP &#8377;{product.mrp.toFixed(2)}
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      Save &#8377;{savings.toFixed(2)} ({marginPercent}%)
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="inline-block rounded-lg bg-yellow-100 px-3 py-1 text-xs font-bold text-[#A68B3D]">
                    +{product.gstPercent}% GST Extra
                  </span>
                  <span className="mt-1 block text-[11px] text-slate-500">
                    HSN Code: {product.hsnCode}
                  </span>
                </div>
              </div>

              <ProductDetailClient product={product} />
            </div>

            {/* Wholesale Batch & Storage Specs */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Batch No.
                </span>
                <span className="mt-1 block text-xs font-bold text-[#14231A]">
                  {product.batchNo}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Expiry Date
                </span>
                <span className="mt-1 block text-xs font-bold text-[#14231A]">
                  {product.expiryDate}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  HSN Code
                </span>
                <span className="mt-1 block text-xs font-bold text-[#14231A]">
                  {product.hsnCode}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  GST Slab
                </span>
                <span className="mt-1 block text-xs font-bold text-[#14231A]">
                  {product.gstPercent}% GST
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical & Medicine Details Sections */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#14231A]">
                Product Overview
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="text-lg font-bold text-[#14231A]">
                Therapeutic Uses &amp; Indications
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {product.uses.map((use) => (
                  <li key={use} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1B7A4E]" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="text-lg font-bold text-[#14231A]">
                Dosage &amp; Dispensing Guidance
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {product.dosageInfo}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50/50 p-6">
              <h2 className="text-base font-bold text-[#14231A]">
                Safety Advice &amp; Precautions
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
                {product.safetyNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C4A35A]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#14231A]">
                Storage Instructions
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {product.storage}
              </p>
              <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                Need bulk institutional pricing? Call{" "}
                <a
                  href="tel:+918299770727"
                  className="font-semibold text-[#1B7A4E] hover:underline"
                >
                  +918299770727
                </a>
                .
              </div>
            </div>
          </div>
        </div>

        {/* Related Medicines */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#14231A]">
                More in {product.category}
              </h2>
              <Link
                href={`/products?category=${encodeURIComponent(
                  product.category
                )}`}
                className="text-sm font-semibold text-[#1B7A4E] hover:underline"
              >
                View All &rarr;
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
