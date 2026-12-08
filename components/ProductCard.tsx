"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const marginPercent =
    product.mrp > 0
      ? Math.max(0, Math.round(((product.mrp - product.ptr) / product.mrp) * 100))
      : 0;

  const handleAdd = () => {
    if (!isAuthenticated) {
      router.push(
        `/login?reason=cart&redirect=${encodeURIComponent(pathname)}`
      );
      return;
    }
    const added = addToCart(product, qty);
    if (added) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1200);
    }
  };

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs transition-all duration-200 hover:border-teal-300 hover:shadow-md">
      {/* Product Image Stage */}
      <Link
        href={`/products/${product.id}`}
        className="relative block h-48 w-full overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/60 border-b border-slate-100"
      >
        <Image
          src={product.image}
          alt={`${product.name} - ${product.packSize}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#0B1528]/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 shadow-xs backdrop-blur-xs">
            {marginPercent}% Margin
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs backdrop-blur-xs ${
              product.inStock
                ? "bg-emerald-50/95 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-rose-50/95 text-rose-700 ring-1 ring-rose-200"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                product.inStock ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </Link>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <span className="text-[#0D9488]">{product.category}</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 normal-case tracking-normal">
              {product.packSize}
            </span>
          </div>

          <Link href={`/products/${product.id}`} className="block">
            <h3 className="mt-2 text-base font-bold text-[#0B1528] group-hover:text-[#0D9488] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">
            {product.composition}
          </p>

          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
            <span>
              Mfr:{" "}
              <span className="font-semibold text-slate-700">
                {product.manufacturer}
              </span>
            </span>
            <Link
              href={`/products/${product.id}`}
              className="font-semibold text-[#0D9488] hover:underline"
            >
              Details &rsaquo;
            </Link>
          </div>
        </div>

        {/* Pricing + Cart Actions */}
        <div className="mt-4 space-y-3.5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2.5">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                PTR (Retailer)
              </span>
              <span className="text-lg font-extrabold text-[#0B1528]">
                &#8377;{product.ptr.toFixed(2)}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-xs font-medium text-slate-400 line-through">
                MRP &#8377;{product.mrp.toFixed(2)}
              </span>
              <span className="inline-block rounded bg-amber-100/80 px-1.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                +{product.gstPercent}% GST
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white shadow-2xs">
              <button
                type="button"
                disabled={!product.inStock || qty <= 1}
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                className="px-2.5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-l-xl disabled:opacity-40 transition-colors"
              >
                &minus;
              </button>
              <span className="min-w-7 text-center text-xs font-bold text-[#0B1528]">
                {qty}
              </span>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => setQty((prev) => prev + 1)}
                aria-label="Increase quantity"
                className="px-2.5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-r-xl disabled:opacity-40 transition-colors"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition-colors ${
                !product.inStock
                  ? "cursor-not-allowed bg-slate-200 text-slate-500"
                  : addedFeedback
                  ? "bg-emerald-600"
                  : "bg-[#0D9488] hover:bg-[#0F766E]"
              }`}
            >
              {!product.inStock ? (
                "Out of Stock"
              ) : addedFeedback ? (
                <>
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Added!
                </>
              ) : (
                <>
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
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
