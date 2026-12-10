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
        (acc, item) =>
          acc + (item.product.mrp - item.product.ptr) * item.quantity,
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
      className={`fixed inset-0 z-[100] ${
        isCartOpen
          ? "visible pointer-events-auto"
          : "invisible pointer-events-none"
      }`}
    >
      <div
        onClick={closeCart}
        className={`fixed inset-0 bg-[var(--brand-navy)]/55 transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)] ${
          isCartOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Order cart"
        data-open={isCartOpen}
        className={`cart-drawer-panel fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-[var(--background)] shadow-2xl transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out)] ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 bg-[var(--brand-navy)] px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--brand-accent)]/40 bg-white p-1">
                <Image
                  src="/cart-icon.png"
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-extrabold tracking-[-0.03em]">
                    Order cart
                  </h2>
                  {isAuthenticated && totalItems > 0 && (
                    <span className="rounded-[6px] bg-[var(--brand-accent)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-navy)]">
                      {totalItems}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  {isAuthenticated && user
                    ? `${user.name} · GST billing`
                    : "Licensed wholesale · Chitranshu Pharma"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-white/15 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {isAuthenticated && items.length > 0 && (
          <div className="border-b border-slate-200 bg-white px-5 py-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              {amountRemaining > 0 ? (
                <span className="text-slate-600">
                  Add{" "}
                  <strong className="text-[var(--brand-navy)]">
                    ₹{amountRemaining.toFixed(0)}
                  </strong>{" "}
                  more for{" "}
                  <strong className="text-[var(--brand-accent)]">
                    free same-day dispatch
                  </strong>
                </span>
              ) : (
                <span className="font-semibold text-emerald-700">
                  Free same-day dispatch unlocked
                </span>
              )}
              <span className="shrink-0 text-[11px] font-bold text-slate-400">
                {dispatchProgress}%
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${dispatchProgress}%` }}
                  className={`h-full rounded-full transition-all duration-[var(--duration-slow)] ease-[var(--ease-out)] ${
                  amountRemaining === 0
                    ? "bg-emerald-500"
                    : "bg-[var(--brand-accent)]"
                }`}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {!isAuthenticated ? (
            <div className="cart-empty-enter flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--brand-accent)_30%,transparent)] bg-white p-4">
                <Image
                  src="/cart-icon.png"
                  alt=""
                  width={80}
                  height={80}
                  className="h-20 w-20 object-contain"
                />
              </div>
              <h3 className="mt-5 text-base font-bold text-[var(--brand-navy)]">
                Sign in to use your cart
              </h3>
              <p className="mt-1.5 max-w-[240px] text-sm leading-relaxed text-slate-500">
                Wholesale ordering is for registered chemists and medical stores
                only.
              </p>
              <Link
                href="/login?reason=cart&redirect=/cart"
                onClick={closeCart}
                className="btn-primary mt-6 !px-7 !py-2.5"
              >
                Chemist login
              </Link>
              <Link
                href="/register"
                onClick={closeCart}
                className="link-brand cart-empty-enter-delay mt-3 text-xs"
              >
                New pharmacy registration →
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty-enter flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--brand-accent)_30%,transparent)] bg-white p-4">
                <Image
                  src="/cart-icon.png"
                  alt=""
                  width={80}
                  height={80}
                  className="h-20 w-20 object-contain"
                />
              </div>
              <h3 className="mt-5 text-base font-bold text-[var(--brand-navy)]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-[240px] text-sm leading-relaxed text-slate-500">
                Browse the wholesale catalog and add strip or box quantities to
                place an order.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="btn-primary mt-6 !px-7 !py-2.5"
              >
                Browse catalog
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {totalSavings > 0 && (
                <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                  <span className="font-medium">Retailer margin vs MRP</span>
                  <strong>₹{totalSavings.toFixed(2)}</strong>
                </div>
              )}

              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="hover-lift flex gap-3 border border-[var(--border)] bg-white p-3"
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={closeCart}
                    className="relative h-16 w-16 shrink-0 overflow-hidden border border-slate-100 bg-slate-50"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                          {product.manufacturer}
                        </span>
                        <Link
                          href={`/products/${product.id}`}
                          onClick={closeCart}
                          className="mt-0.5 block truncate text-sm font-bold text-[var(--brand-navy)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--brand-accent)]"
                        >
                          {product.name}
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="shrink-0 p-1 text-slate-400 transition-colors hover:text-rose-600"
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

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                      <span>{product.packSize}</span>
                      <span>·</span>
                      <span>PTR ₹{product.ptr.toFixed(2)}</span>
                      <span className="text-slate-400 line-through">
                        ₹{product.mrp.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/70"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold text-[var(--brand-navy)]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/70"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="block text-sm font-extrabold text-[var(--brand-navy)]">
                          ₹{(product.ptr * quantity).toFixed(2)}
                        </span>
                        <span className="block text-[10px] font-semibold text-[#C4A35A]">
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

        {isAuthenticated && items.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-5 space-y-3.5">
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal (PTR)</dt>
                <dd className="font-semibold text-[var(--brand-navy)]">
                  ₹{subtotal.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Estimated GST</dt>
                <dd className="font-semibold text-[var(--brand-navy)]">
                  ₹{totalGst.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-[var(--brand-navy)]">
                <dt>Grand total</dt>
                <dd className="text-[var(--brand-accent)]">₹{grandTotal.toFixed(2)}</dd>
              </div>
            </dl>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={clearCart}
                className="btn-secondary !px-4 !py-3 text-xs"
              >
                Clear
              </button>
              <Link
                href="/cart"
                onClick={closeCart}
                className="btn-primary flex-1 !py-3"
              >
                Proceed to checkout →
              </Link>
            </div>

            <p className="text-center text-[10px] font-medium text-slate-400">
              Genuine stock · HSN-wise GST invoice
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
