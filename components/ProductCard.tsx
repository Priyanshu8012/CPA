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
    <article className="hover-lift group flex h-full flex-col justify-between border border-[var(--border)] bg-white">
      <Link
        href={`/products/${product.id}`}
        className="relative block h-44 w-full overflow-hidden border-b border-slate-100 bg-slate-50"
      >
        <Image
          src={product.image}
          alt={`${product.name} — ${product.packSize}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain p-4 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:scale-[1.04]"
        />
        <span
          className={`absolute left-3 top-3 text-[11px] font-semibold ${
            product.inStock ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {product.inStock ? "In stock" : "Out of stock"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {product.category}
          </p>

          <Link href={`/products/${product.id}`} className="block">
            <h3 className="mt-1.5 text-[15px] font-bold leading-snug tracking-tight text-[var(--brand-navy)] transition-colors duration-[var(--duration-fast)] group-hover:text-[var(--brand-accent)]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {product.composition}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>
              Mfr{" "}
              <span className="font-semibold text-slate-700">
                {product.manufacturer}
              </span>
            </span>
            <span className="text-slate-300">·</span>
            <span>{product.packSize}</span>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                PTR
              </span>
              <span className="text-xl font-extrabold tracking-tight text-[var(--brand-navy)]">
                ₹{product.ptr.toFixed(2)}
              </span>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p className="line-through">MRP ₹{product.mrp.toFixed(2)}</p>
              <p className="mt-0.5 font-semibold text-[var(--brand-navy)]">
                {marginPercent}% margin · GST {product.gstPercent}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border border-slate-200">
              <button
                type="button"
                disabled={!product.inStock || qty <= 1}
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-8 text-center text-xs font-bold text-[var(--brand-navy)]">
                {qty}
              </span>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => setQty((prev) => prev + 1)}
                aria-label="Increase quantity"
                className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`flex flex-1 items-center justify-center rounded-[var(--radius)] px-4 py-2.5 text-xs font-semibold transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] ${
                !product.inStock
                  ? "cursor-not-allowed bg-slate-300 text-slate-600"
                  : addedFeedback
                    ? "bg-emerald-700 text-white"
                    : "btn-primary !px-4 !py-2.5 text-xs"
              }`}
            >
              {!product.inStock
                ? "Out of stock"
                : addedFeedback
                  ? "Added"
                  : "Add to cart"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
