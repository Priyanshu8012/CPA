"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import PageBanner from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

interface OrderFormState {
  shopName: string;
  phone: string;
  address: string;
  notes: string;
}

export default function OrderCartPage() {
  const { isAuthenticated } = useAuth();
  const {
    items,
    subtotal,
    totalGst,
    grandTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [form, setForm] = useState<OrderFormState>({
    shopName: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.shopName.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Please fill in Chemist Shop Name, Phone Number, and Delivery Address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setError("");
    setSubmitting(true);
    const orderRef = `CP-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          shopName: form.shopName,
          phone: form.phone,
          address: form.address,
          notes: form.notes,
          subtotal,
          gstTotal: totalGst,
          grandTotal,
          items: items.map((i) => ({
            id: i.product.id,
            name: i.product.name,
            packSize: i.product.packSize,
            ptr: i.product.ptr,
            gstPercent: i.product.gstPercent,
            quantity: i.quantity,
          })),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Could not save order to database.");
      }
      setPlacedOrderId(orderRef);
      clearCart();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrderId) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#0B1528]">
            Order Request Submitted!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Reference ID:{" "}
            <strong className="text-[#0D9488]">{placedOrderId}</strong>
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Our dispatch team at Chitranshu Pharmaceuticals will confirm batch
            availability and share your GST invoice shortly on{" "}
            <span className="font-medium text-[#0B1528]">{form.phone}</span>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/products"
              className="rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
            >
              Continue Ordering
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0B1528] hover:bg-slate-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <div>
        <PageBanner
          eyebrow="B2B Order Summary"
          title="Your Order Cart"
          description="Verify PTR rates, GST breakdown, and delivery details before submitting your wholesale order."
          breadcrumb="Order Cart"
        />
        <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <h2 className="text-xl font-bold text-[#0B1528]">
              Login Required to Access Cart
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Only verified chemists, hospitals, and registered B2B buyers can
              add medicines and place wholesale orders.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login?reason=cart&redirect=/cart"
                className="rounded-xl bg-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
              >
                Login to Continue
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-[#0B1528] hover:bg-slate-50"
              >
                Register as Retailer
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        eyebrow="B2B Order Summary"
        title="Your Order Cart"
        description="Verify PTR rates, GST breakdown, and delivery details before submitting your wholesale order."
        breadcrumb="Order Cart"
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

      {items.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-bold text-[#0B1528]">
            Your order cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Add medicines or surgical items from our Products Catalog to place a
            wholesale order.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
          >
            Browse Products Catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-7">
            {items.map(({ product, quantity }) => {
              const lineTotal = product.ptr * quantity;
              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#0D9488]">
                      {product.category} &bull; {product.manufacturer}
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-[#0B1528]">
                      {product.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {product.composition} ({product.packSize})
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-700">
                      PTR: &#8377;{product.ptr.toFixed(2)} &bull; GST:{" "}
                      {product.gstPercent}%
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity for ${product.name}`}
                        className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200/60"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-[#0B1528]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity for ${product.name}`}
                        className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200/60"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-[#0B1528]">
                        &#8377;{lineTotal.toFixed(2)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="mt-0.5 text-xs font-medium text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary & Delivery Form */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#0B1528]">
                Price Summary (PTR + GST)
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>Subtotal (PTR)</dt>
                  <dd className="font-medium text-[#0B1528]">
                    &#8377;{subtotal.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Estimated GST</dt>
                  <dd className="font-medium text-[#0B1528]">
                    &#8377;{totalGst.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#0B1528]">
                  <dt>Grand Total</dt>
                  <dd className="text-[#0D9488]">
                    &#8377;{grandTotal.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <h2 className="text-lg font-bold text-[#0B1528]">
                Delivery Details
              </h2>

              {error && (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="shop-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Chemist / Hospital Name *
                </label>
                <input
                  id="shop-name"
                  type="text"
                  value={form.shopName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shopName: e.target.value }))
                  }
                  placeholder="e.g. Verma Medical Store"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-phone"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Mobile Number *
                </label>
                <input
                  id="delivery-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-address"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Delivery Address *
                </label>
                <textarea
                  id="delivery-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder="Shop/Clinic address with city & PIN code"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Order Notes (Optional)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Urgent dispatch, cold-chain box, etc."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#0D9488] py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? "Placing Order..."
                  : `Place Order (\u20B9${grandTotal.toFixed(2)})`}
              </button>
            </form>
          </div>
        </div>
      )}
      </section>
    </div>
  );
}
