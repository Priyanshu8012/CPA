"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";

interface OrderItem {
  product?: Product;
  id?: string;
  name?: string;
  packSize?: string;
  ptr?: number;
  mrp?: number;
  gstPercent?: number;
  quantity: number;
}

interface OrderRecord {
  id: number;
  order_ref: string;
  shop_name: string;
  phone: string;
  address: string;
  notes?: string;
  subtotal: number;
  gst_total: number;
  grand_total: number;
  status: "Pending" | "Confirmed" | "Dispatched" | "Delivered" | "Cancelled";
  courier_name?: string | null;
  tracking_id?: string | null;
  items_json: string | OrderItem[];
  created_at: string;
}

const STEPS: Array<OrderRecord["status"]> = [
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
];

function parseItems(raw: string | OrderItem[]): OrderItem[] {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function OrdersPage() {
  const { addToCart, openCart } = useCart();
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter your Order Reference (e.g. CP-123456) or Phone Number.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const isRef = trimmed.toUpperCase().startsWith("CP-");
      const param = isRef
        ? `orderRef=${encodeURIComponent(trimmed.toUpperCase())}`
        : `phone=${encodeURIComponent(trimmed)}`;
      const res = await fetch(`/api/orders?${param}`);
      const data = (await res.json()) as { orders?: OrderRecord[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to fetch orders");
      setOrders(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  function handleReorder(order: OrderRecord) {
    const items = parseItems(order.items_json);
    let added = 0;
    for (const item of items) {
      if (item.product && item.product.id) {
        if (addToCart(item.product, item.quantity || 1)) {
          added++;
        }
      }
    }
    if (added > 0) {
      openCart();
    } else {
      alert("Please login as a verified retailer to reorder items into your cart.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Executive Hero Banner */}
      <section className="bg-gradient-to-r from-[#14231A] via-[#12264B] to-[#14231A] py-10 text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              B2B Retailer Portal • Live Dispatch Status
            </span>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Order History &amp; Live Tracking
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Track your wholesale pharma orders, download GST invoices, or reorder in one click.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#1B7A4E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#145C3B]"
          >
            Browse Products
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">

        <form
          onSubmit={handleSearch}
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order Ref (e.g. CP-482910) or Registered Mobile Number..."
              className="w-full rounded-xl border border-slate-300 py-2.5 px-4 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Searching..." : "Track Orders"}
          </button>
        </form>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!searched && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-sm font-bold text-[#1B7A4E]">
                01
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Enter Order Ref or Phone
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Apna Order Reference (jaise CP-482910) ya registered mobile number daalkar search karein.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-sm font-bold text-[#1B7A4E]">
                02
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Live Dispatch &amp; Courier ID
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Pending se Delivered tak har stage ka live status aur courier tracking ID dekhein.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-sm font-bold text-[#1B7A4E]">
                03
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                GST Invoice &amp; 1-Click Reorder
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Apna GST Tax Invoice print/PDF save karein ya ek click me pichla order repeat karein.
              </p>
            </div>
          </div>
        )}

        {searched && !loading && orders.length === 0 && !error && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="mt-1 text-lg font-semibold text-slate-800">
              No orders found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Check your Order Reference or Phone Number and try again.
            </p>
          </div>
        )}

        <div className="space-y-6">
          {orders.map((order) => {
            const items = parseItems(order.items_json);
            const currentStepIdx = STEPS.indexOf(order.status);
            const isCancelled = order.status === "Cancelled";

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-bold text-slate-900">
                        {order.order_ref}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isCancelled
                            ? "bg-red-100 text-red-700"
                            : order.status === "Delivered"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {order.shop_name} • {order.phone} •{" "}
                      {new Date(order.created_at).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      GST Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Quick Reorder
                    </button>
                  </div>
                </div>

                {/* Live Status Stepper */}
                {isCancelled ? (
                  <div className="my-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    This order has been cancelled.
                  </div>
                ) : (
                  <div className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {STEPS.map((step, idx) => {
                      const active = currentStepIdx >= idx;
                      return (
                        <div
                          key={step}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                            active
                              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 bg-slate-50 text-slate-400"
                          }`}
                        >
                          <span>{active ? "✓" : "○"}</span>
                          <span>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {(order.courier_name || order.tracking_id) && (
                  <div className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-2.5 text-xs text-emerald-900">
                    <span className="font-semibold">Dispatch Details:</span>{" "}
                    {order.courier_name || "Courier"} — Tracking ID:{" "}
                    <span className="font-mono font-bold">
                      {order.tracking_id || "N/A"}
                    </span>
                  </div>
                )}

                {/* Items summary */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500">
                        <th className="py-2 font-medium">Product</th>
                        <th className="py-2 font-medium">Qty</th>
                        <th className="py-2 text-right font-medium">PTR</th>
                        <th className="py-2 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, idx) => {
                        const name = item.product?.name || item.name || "Item";
                        const ptr = Number(item.product?.ptr ?? item.ptr ?? 0);
                        return (
                          <tr key={idx}>
                            <td className="py-2 font-medium text-slate-800">{name}</td>
                            <td className="py-2 text-slate-600">{item.quantity}</td>
                            <td className="py-2 text-right text-slate-600">
                              ₹{ptr.toFixed(2)}
                            </td>
                            <td className="py-2 text-right font-semibold text-slate-900">
                              ₹{(ptr * item.quantity).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-6 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>Subtotal: ₹{Number(order.subtotal).toFixed(2)}</span>
                  <span>GST: ₹{Number(order.gst_total).toFixed(2)}</span>
                  <span className="text-sm font-bold text-slate-900">
                    Grand Total: ₹{Number(order.grand_total).toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* GST Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl print:max-h-none print:shadow-none">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 print:hidden">
              <h2 className="text-lg font-bold text-slate-900">
                Tax Invoice — {invoiceOrder.order_ref}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-800">
              <div className="flex justify-between border-b border-slate-200 pb-3">
                <div>
                  <p className="text-base font-bold text-emerald-800">
                    Chitranshu Pharmaceuticals Agency
                  </p>
                  <p>Authorized B2B Pharma Distributor</p>
                  <p>GSTIN: 09ABWPY2330C3ZA</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">Invoice / Order Ref: {invoiceOrder.order_ref}</p>
                  <p>Date: {new Date(invoiceOrder.created_at).toLocaleDateString("en-IN")}</p>
                  <p>Status: {invoiceOrder.status}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-slate-900">Billed To:</p>
                <p className="font-semibold">{invoiceOrder.shop_name}</p>
                <p>Phone: {invoiceOrder.phone}</p>
                <p>{invoiceOrder.address}</p>
              </div>

              <table className="w-full border-collapse border border-slate-200 text-left">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-200 p-2">#</th>
                    <th className="border border-slate-200 p-2">Item</th>
                    <th className="border border-slate-200 p-2">Qty</th>
                    <th className="border border-slate-200 p-2 text-right">PTR</th>
                    <th className="border border-slate-200 p-2 text-right">GST %</th>
                    <th className="border border-slate-200 p-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {parseItems(invoiceOrder.items_json).map((item, idx) => {
                    const name = item.product?.name || item.name || "Item";
                    const ptr = Number(item.product?.ptr ?? item.ptr ?? 0);
                    const gst = Number(item.product?.gstPercent ?? item.gstPercent ?? 12);
                    return (
                      <tr key={idx}>
                        <td className="border border-slate-200 p-2">{idx + 1}</td>
                        <td className="border border-slate-200 p-2">{name}</td>
                        <td className="border border-slate-200 p-2">{item.quantity}</td>
                        <td className="border border-slate-200 p-2 text-right">
                          ₹{ptr.toFixed(2)}
                        </td>
                        <td className="border border-slate-200 p-2 text-right">{gst}%</td>
                        <td className="border border-slate-200 p-2 text-right">
                          ₹{(ptr * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex flex-col items-end gap-1 pt-2">
                <p>Subtotal: ₹{Number(invoiceOrder.subtotal).toFixed(2)}</p>
                <p>GST Total: ₹{Number(invoiceOrder.gst_total).toFixed(2)}</p>
                <p className="text-sm font-bold">
                  Grand Total: ₹{Number(invoiceOrder.grand_total).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
