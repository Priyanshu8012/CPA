"use client";

import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

interface OrderDetail {
  id: number;
  order_ref: string;
  shop_name: string;
  phone: string;
  address: string;
  notes: string | null;
  subtotal: number;
  gst_total: number;
  grand_total: number;
  status: string;
  items_json: unknown;
  salesman_name: string | null;
  created_at: string;
}

function OrderInvoiceContent() {
  const params = useParams<{ id: string }>();
  const id = Number(params?.id ?? 0);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d: { orders?: OrderDetail[] }) => {
        setOrder((d.orders ?? []).find((o) => o.id === id) ?? null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading invoice...</div>;
  }

  if (!order) {
    return <div className="p-10 text-center text-sm text-rose-600">Order not found.</div>;
  }

  let items: { name?: string; packing?: string; qty?: number; price?: number; unit?: string }[] = [];
  try {
    const parsed = typeof order.items_json === "string" ? JSON.parse(order.items_json) : order.items_json;
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }

  return (
    <div className="mx-auto max-w-3xl bg-white p-8 text-slate-900">
      <div className="mb-6 flex items-center justify-between border-b border-slate-300 pb-4 print:hidden">
        <a href="/admin" className="text-xs font-bold text-[#0D9488] hover:underline">
          &larr; Back to Admin
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-[#0B1528] px-4 py-2 text-xs font-bold text-white"
        >
          Print Invoice
        </button>
      </div>

      <div className="flex justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1528]">
            CHITRANSHU PHARMACEUTICALS AGENCY
          </h1>
          <p className="text-xs text-slate-600">
            Nathupur Bhullanpur P.A.C Varanasi &bull; GSTIN: 09ABWPY2330C3ZA
          </p>
          <p className="text-xs text-slate-600">Phone: +91 8299770727</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-extrabold uppercase">Wholesale Invoice</p>
          <p className="text-xs font-bold text-[#0D9488]">{order.order_ref}</p>
          <p className="text-xs text-slate-500">
            Date: {new Date(order.created_at).toLocaleDateString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
        <div>
          <span className="font-bold uppercase text-slate-400">Billed To:</span>
          <p className="mt-1 font-bold text-slate-900">{order.shop_name}</p>
          <p className="text-slate-600">{order.phone}</p>
          <p className="text-slate-600">{order.address}</p>
        </div>
        <div className="sm:text-right">
          <span className="font-bold uppercase text-slate-400">Order Status:</span>
          <p className="mt-1 font-bold">{order.status}</p>
          {order.salesman_name && (
            <p className="text-slate-600">Salesman: {order.salesman_name}</p>
          )}
        </div>
      </div>

      <table className="mt-6 w-full border-collapse border border-slate-200 text-left text-xs">
        <thead className="bg-slate-100 text-slate-600 uppercase">
          <tr>
            <th className="border border-slate-200 p-2.5">#</th>
            <th className="border border-slate-200 p-2.5">Product</th>
            <th className="border border-slate-200 p-2.5">Packing</th>
            <th className="border border-slate-200 p-2.5 text-center">Qty</th>
            <th className="border border-slate-200 p-2.5 text-right">Rate</th>
            <th className="border border-slate-200 p-2.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td className="border border-slate-200 p-2.5">{i + 1}</td>
              <td className="border border-slate-200 p-2.5 font-semibold">
                {item.name || "Product"}
              </td>
              <td className="border border-slate-200 p-2.5">{item.packing || "—"}</td>
              <td className="border border-slate-200 p-2.5 text-center">
                {item.qty ?? 1} {item.unit || ""}
              </td>
              <td className="border border-slate-200 p-2.5 text-right">
                &#8377;{Number(item.price ?? 0).toFixed(2)}
              </td>
              <td className="border border-slate-200 p-2.5 text-right font-bold">
                &#8377;{((item.qty ?? 1) * Number(item.price ?? 0)).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-5 flex justify-end">
        <div className="w-64 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-600">Subtotal:</span>
            <span className="font-semibold">&#8377;{Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">GST:</span>
            <span className="font-semibold">&#8377;{Number(order.gst_total).toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-300 pt-1.5 text-sm font-extrabold">
            <span>Grand Total:</span>
            <span>&#8377;{Number(order.grand_total).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderInvoicePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading invoice...</div>}>
      <OrderInvoiceContent />
    </Suspense>
  );
}
