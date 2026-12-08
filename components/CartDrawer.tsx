"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const FREE_DISPATCH_THRESHOLD = 2000;

export default function CartDrawer() {
  const { isAuthenticated, user } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    totalGst,
    grandTotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  const totalSavings = useMemo(
    () =>
      items.reduce(
        (acc, item) => acc + (item.product.mrp - item.product.ptr) * item.quantity,
        0
      ),
    [items]
  );

  const dispatchProgress = Math.min(
    100,
    Math.round((subtotal / FREE_DISPATCH_THRESHOLD) * 100)
  );
  const amountRemaining = Math.max(0, FREE_DISPATCH_THRESHOLD - subtotal);

  return (
    <div
      aria-hidden={!isCartOpen}
      className={`fixed inset-0 z-50 transition-visibility duration-300 ${
        isCartOpen ? "visible" : "invisible pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 bg-[#0B1528]/60 backdrop-blur-xs transition-opacity duration-300 ${
          isCartOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Right-to-Left Slide-Over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Wholesale Order Cart"
        className={`fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-slate-50 shadow-2xl transition-transform duration-300 ease-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Executive Brand Header */}
        <div className="bg-gradient-to-r from-[#0B1528] via-[#12264B] to-[#0B1528] px-5 py-4 text-white shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-xs">
                <Image
                  src={
                    isAuthenticated && totalItems > 0
                      ? "/Pharmacy Shopping Cart Icon.png"
                      : "/Bold Black Shopping Cart Icon.png"
                  }
                  alt="Cart"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain scale-110"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight">
                    Wholesale Order Cart
                  </h2>
                  {isAuthenticated && totalItems > 0 && (
                    <span className="rounded-full bg-[#0D9488] px-2 py-0.5 text-[11px] font-bold text-white">
                      {totalItems}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300">
                  {isAuthenticated && user
                    ? `Buyer: ${user.name} \u2022 GST Billing`
                    : "Chitranshu Pharmaceuticals \u2022 B2B Portal"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart drawer"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white transition-colors"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Free Express Dispatch Progress Strip */}
        {isAuthenticated && items.length > 0 && (
          <div className="border-b border-slate-200 bg-white px-5 py-3">
            <div className="flex items-center justify-between text-xs">
              {amountRemaining > 0 ? (
                <span className="text-slate-600">
                  Add{" "}
                  <strong className="text-[#0B1528]">
                    &#8377;{amountRemaining.toFixed(0)}
                  </strong>{" "}
                  more for{" "}
                  <strong className="text-[#0D9488]">
                    Free Same-Day Dispatch
                  </strong>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <svg
                    className="h-4 w-4 text-emerald-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Unlocked: Free Same-Day Express Dispatch!
                </span>
              )}
              <span className="text-[11px] font-bold text-slate-400">
                {dispatchProgress}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${dispatchProgress}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  amountRemaining === 0
                    ? "bg-emerald-500"
                    : "bg-gradient-to-r from-[#0D9488] to-[#14B8A6]"
                }`}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {!isAuthenticated ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-slate-200 bg-white p-4 shadow-sm">
                <Image
                  src="/Bold Black Shopping Cart Icon.png"
                  alt="Empty Cart"
                  width={80}
                  height={80}
                  className="h-20 w-20 object-contain opacity-85"
                />
              </div>
              <h3 className="mt-5 text-base font-bold text-[#0B1528]">
                Your cart is empty
              </h3>
              <Link
                href="/login?reason=cart&redirect=/cart"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] px-8 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0D9488] transition-all"
              >
                Login
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-slate-200 bg-white p-4 shadow-sm">
                <Image
                  src="/Bold Black Shopping Cart Icon.png"
                  alt="Empty Cart"
                  width={80}
                  height={80}
                  className="h-20 w-20 object-contain opacity-85"
                />
              </div>
              <h3 className="mt-5 text-base font-bold text-[#0B1528]">
                Your cart is empty
              </h3>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] px-8 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0D9488] transition-all"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Retailer Margin Savings Pill */}
              {totalSavings > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs text-emerald-800">
                  <span className="font-medium">Total Retailer Margin Saved</span>
                  <strong className="text-emerald-700">
                    &#8377;{totalSavings.toFixed(2)} vs MRP
                  </strong>
                </div>
              )}

              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="group flex gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition-all hover:border-teal-200 hover:shadow-sm"
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5 transition-transform duration-200 group-hover:scale-105"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0D9488]">
                          {product.manufacturer}
                        </span>
                        <Link
                          href={`/products/${product.id}`}
                          onClick={closeCart}
                          className="block truncate text-sm font-bold text-[#0B1528] hover:text-[#0D9488]"
                        >
                          {product.name}
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                      >
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>

                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{product.packSize}</span>
                      <span>&bull;</span>
                      <span>PTR &#8377;{product.ptr.toFixed(2)}</span>
                      <span className="text-slate-400 line-through">
                        &#8377;{product.mrp.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/60 rounded-l-lg"
                        >
                          &minus;
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold text-[#0B1528]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/60 rounded-r-lg"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="block text-sm font-extrabold text-[#0B1528]">
                          &#8377;{(product.ptr * quantity).toFixed(2)}
                        </span>
                        <span className="block text-[10px] font-semibold text-[#D97706]">
                          +{product.gstPercent}% GST
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Executive Footer */}
        {isAuthenticated && items.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-5 shadow-[0_-4px_20px_rgba(11,21,40,0.06)] space-y-3.5">
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal (PTR)</dt>
                <dd className="font-semibold text-[#0B1528]">
                  &#8377;{subtotal.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Estimated GST</dt>
                <dd className="font-semibold text-[#0B1528]">
                  &#8377;{totalGst.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-[#0B1528]">
                <dt>Grand Total</dt>
                <dd className="text-[#0D9488]">
                  &#8377;{grandTotal.toFixed(2)}
                </dd>
              </div>
            </dl>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={clearCart}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Clear
              </button>
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#14B8A6] py-3 text-center text-sm font-semibold text-white shadow-md shadow-teal-900/20 hover:from-[#0F766E] hover:to-[#0D9488] transition-all"
              >
                Proceed to Checkout &rarr;
              </Link>
            </div>

            <p className="text-center text-[10px] font-medium text-slate-400">
              100% Genuine Medicines &bull; HSN-Wise GST Invoice Guaranteed
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
