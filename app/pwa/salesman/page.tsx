"use client";

import { useCallback, useEffect, useState } from "react";

interface SalesmanOrder {
  id: number;
  order_ref: string;
  shop_name: string;
  phone: string;
  address: string;
  grand_total: number;
  status: string;
  salesman_name: string | null;
}

export default function PwaSalesmanDashboardPage() {
  const [orders, setOrders] = useState<SalesmanOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    const res = await fetch("/api/orders");
    const data = (await res.json()) as { orders?: SalesmanOrder[] };
    setOrders(data.orders ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadOrders();
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div>
          <span className="inline-block rounded-full bg-yellow-50 px-3 py-1 text-[10px] font-bold uppercase text-yellow-800 ring-1 ring-yellow-200">
            Salesman Field Portal
          </span>
          <h1 className="mt-1 text-xl font-extrabold text-[#14231A]">
            Delivery &amp; Order Status
          </h1>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : (
          orders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#14231A]">
                    {o.order_ref} &mdash; {o.shop_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {o.phone} &bull; {o.address}
                  </p>
                  {o.salesman_name && (
                    <p className="mt-1 text-[11px] font-semibold text-yellow-800">
                      Assigned: {o.salesman_name}
                    </p>
                  )}
                </div>
                <p className="text-sm font-extrabold text-[#1B7A4E]">
                  &#8377;{Number(o.grand_total).toFixed(2)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <span className="text-xs font-bold text-slate-600">
                  Status: {o.status}
                </span>
                <select
                  value={o.status}
                  onChange={(e) => void updateStatus(o.id, e.target.value)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold"
                >
                  {["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"].map(
                    (st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
