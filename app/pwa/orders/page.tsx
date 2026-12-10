"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderRow {
  id: number;
  order_ref: string;
  shop_name: string;
  phone: string;
  grand_total: number;
  status: string;
  created_at: string;
}

export default function PwaOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d: { orders?: OrderRow[] }) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-[#14231A]">PWA Orders</h1>
            <p className="text-xs text-slate-500">Recent counter orders &amp; status</p>
          </div>
          <Link
            href="/pwa/catalog"
            className="rounded-xl bg-[#1B7A4E] px-4 py-2 text-xs font-bold text-white"
          >
            + New Order
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : (
          orders.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div>
                <p className="text-sm font-bold text-[#14231A]">
                  {o.order_ref} &bull; {o.shop_name}
                </p>
                <p className="text-xs text-slate-500">
                  {o.phone} &bull; {new Date(o.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-[#1B7A4E]">
                  &#8377;{Number(o.grand_total).toFixed(2)}
                </p>
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                  {o.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
