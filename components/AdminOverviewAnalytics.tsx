"use client";

import { useMemo, useState } from "react";

interface AnalyticsProduct {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  mrp: number;
  ptr: number;
  in_stock: number;
}

interface AnalyticsOrder {
  id: number;
  order_ref: string;
  grand_total: number;
  status: string;
  created_at?: string;
}

interface AnalyticsPartner {
  id: number;
  is_active: number;
}

interface AnalyticsBanner {
  id: number;
  is_active: number;
}

interface AnalyticsRetailer {
  id: number;
  status: string;
}

interface AnalyticsInquiry {
  id: number;
  status: string;
}

interface AdminOverviewAnalyticsProps {
  products: AnalyticsProduct[];
  orders: AnalyticsOrder[];
  partners: AnalyticsPartner[];
  banners: AnalyticsBanner[];
  retailers: AnalyticsRetailer[];
  inquiries: AnalyticsInquiry[];
}

type ChartMode = "all" | "split" | "pie" | "bar" | "area";
type MetricDataset = "catalog" | "orders" | "revenue" | "users" | "margins" | "operations";

interface ChartDatum {
  label: string;
  value: number;
  secondary?: string;
  color: string;
}

const PALETTE = [
  "#1B7A4E", // Clinical Teal
  "#14231A", // Deep Navy
  "#C4A35A", // Amber
  "#1B7A4E", // Royal Blue
  "#10B981", // Emerald
  "#7C3AED", // Violet
  "#E11D48", // Rose
  "#0891B2", // Cyan
];

export default function AdminOverviewAnalytics({
  products,
  orders,
  partners,
  banners,
  retailers,
  inquiries,
}: AdminOverviewAnalyticsProps) {
  const [chartMode, setChartMode] = useState<ChartMode>("split");
  const [dataset, setDataset] = useState<MetricDataset>("catalog");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { title, subtitle, unitLabel, data, summaryNote } = useMemo(() => {
    if (dataset === "catalog") {
      const counts = new Map<string, { count: number; inStock: number }>();
      for (const p of products) {
        const key = p.category || "Uncategorized";
        const cur = counts.get(key) ?? { count: 0, inStock: 0 };
        cur.count += 1;
        if (p.in_stock === 1) cur.inStock += 1;
        counts.set(key, cur);
      }
      const items: ChartDatum[] = Array.from(counts.entries())
        .sort((a, b) => b[1].count - a[1].count)
        .map(([cat, info], idx) => ({
          label: cat,
          value: info.count,
          secondary: `${info.inStock} in stock`,
          color: PALETTE[idx % PALETTE.length],
        }));

      return {
        title: "Catalog by Category",
        subtitle: "SKU distribution across medicine categories",
        unitLabel: "SKUs",
        data: items,
        summaryNote: `${products.length} products across ${items.length} categories`,
      };
    }

    if (dataset === "margins") {
      const catMargins = new Map<string, { sumMargin: number; count: number }>();
      for (const p of products) {
        const mrp = Number(p.mrp) || 0;
        const ptr = Number(p.ptr) || 0;
        const marginPct = mrp > 0 ? Math.max(0, ((mrp - ptr) / mrp) * 100) : 0;
        const key = p.category || "Other";
        const cur = catMargins.get(key) ?? { sumMargin: 0, count: 0 };
        cur.sumMargin += marginPct;
        cur.count += 1;
        catMargins.set(key, cur);
      }
      const items: ChartDatum[] = Array.from(catMargins.entries())
        .map(([cat, info], idx) => {
          const avg = info.count > 0 ? info.sumMargin / info.count : 0;
          return {
            label: cat,
            value: Number(avg.toFixed(1)),
            secondary: `${info.count} SKUs`,
            color: PALETTE[idx % PALETTE.length],
          };
        })
        .sort((a, b) => b.value - a.value);

      const overallAvg =
        items.length > 0
          ? items.reduce((s, i) => s + i.value, 0) / items.length
          : 0;

      return {
        title: "Average Retailer Margin % by Category",
        subtitle: "PTR-to-MRP margin spread across product categories",
        unitLabel: "% Margin",
        data: items,
        summaryNote: `${overallAvg.toFixed(1)}% average wholesale margin`,
      };
    }

    if (dataset === "orders") {
      const statuses = ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"];
      const map = new Map<string, { count: number; revenue: number }>();
      for (const st of statuses) map.set(st, { count: 0, revenue: 0 });
      for (const o of orders) {
        const st = o.status || "Pending";
        const cur = map.get(st) ?? { count: 0, revenue: 0 };
        cur.count += 1;
        cur.revenue += Number(o.grand_total) || 0;
        map.set(st, cur);
      }
      const items: ChartDatum[] = Array.from(map.entries()).map(([st, info], idx) => ({
        label: st,
        value: info.count,
        secondary: `₹${info.revenue.toFixed(0)}`,
        color: PALETTE[idx % PALETTE.length],
      }));

      const totalRev = orders.reduce((s, o) => s + (Number(o.grand_total) || 0), 0);

      return {
        title: "B2B Orders Pipeline by Status",
        subtitle: "Live order fulfillment funnel & gross order value",
        unitLabel: "Orders",
        data: items,
        summaryNote: `${orders.length} total orders • ₹${totalRev.toFixed(2)} gross value`,
      };
    }

    if (dataset === "revenue") {
      const statuses = ["Delivered", "Dispatched", "Confirmed", "Pending", "Cancelled"];
      const map = new Map<string, { count: number; revenue: number }>();
      for (const st of statuses) map.set(st, { count: 0, revenue: 0 });
      for (const o of orders) {
        const st = o.status || "Pending";
        const cur = map.get(st) ?? { count: 0, revenue: 0 };
        cur.count += 1;
        cur.revenue += Number(o.grand_total) || 0;
        map.set(st, cur);
      }
      const items: ChartDatum[] = Array.from(map.entries()).map(([st, info], idx) => ({
        label: st,
        value: Number(info.revenue.toFixed(2)),
        secondary: `${info.count} orders`,
        color: PALETTE[idx % PALETTE.length],
      }));

      const totalRev = orders.reduce((s, o) => s + (Number(o.grand_total) || 0), 0);
      const avgOrder = orders.length > 0 ? totalRev / orders.length : 0;

      return {
        title: "Revenue Breakdown by Order Status (₹)",
        subtitle: "Gross wholesale billing across order stages",
        unitLabel: "INR (₹)",
        data: items,
        summaryNote: `₹${totalRev.toFixed(2)} total revenue • ₹${avgOrder.toFixed(2)} avg order value`,
      };
    }

    if (dataset === "users") {
      const approved = retailers.filter((r) => r.status === "Approved").length;
      const pending = retailers.filter((r) => r.status === "Pending").length;
      const rejected = retailers.filter((r) => r.status === "Rejected").length;
      const openInq = inquiries.filter((i) => i.status === "New").length;
      const resolvedInq = inquiries.length - openInq;

      const items: ChartDatum[] = [
        {
          label: "Approved Users",
          value: approved,
          secondary: "Verified KYC",
          color: PALETTE[4],
        },
        {
          label: "Pending KYC",
          value: pending,
          secondary: "Awaiting approval",
          color: PALETTE[2],
        },
        {
          label: "Rejected Users",
          value: rejected,
          secondary: "Declined KYC",
          color: PALETTE[6],
        },
        {
          label: "Open Inquiries",
          value: openInq,
          secondary: "New messages",
          color: PALETTE[3],
        },
        {
          label: "Resolved Inquiries",
          value: resolvedInq,
          secondary: "Closed threads",
          color: PALETTE[0],
        },
      ];

      return {
        title: "Registered Users (Retailers KYC) & Inquiries",
        subtitle: "Chemist/retailer onboarding status & trade inquiry queue",
        unitLabel: "Users / Leads",
        data: items,
        summaryNote: `${retailers.length} registered users (${approved} verified, ${pending} pending) • ${inquiries.length} inquiries`,
      };
    }

    // operations
    const activePartners = partners.filter((p) => p.is_active === 1).length;
    const activeBanners = banners.filter((b) => b.is_active === 1).length;
    const approvedKyc = retailers.filter((r) => r.status === "Approved").length;
    const pendingKyc = retailers.filter((r) => r.status === "Pending").length;
    const openInq = inquiries.filter((i) => i.status === "New").length;

    const items: ChartDatum[] = [
      {
        label: "Active Partners",
        value: activePartners,
        secondary: `of ${partners.length} total`,
        color: PALETTE[0],
      },
      {
        label: "Active Banners",
        value: activeBanners,
        secondary: `of ${banners.length} slides`,
        color: PALETTE[1],
      },
      {
        label: "Verified KYC",
        value: approvedKyc,
        secondary: `${pendingKyc} pending`,
        color: PALETTE[4],
      },
      {
        label: "Pending KYC",
        value: pendingKyc,
        secondary: "Awaiting review",
        color: PALETTE[2],
      },
      {
        label: "Open Inquiries",
        value: openInq,
        secondary: `of ${inquiries.length} total`,
        color: PALETTE[3],
      },
    ];

    return {
      title: "Storefront & Operations",
      subtitle: "Partners, banners, KYC queue, and inquiries",
      unitLabel: "Records",
      data: items,
      summaryNote: `${activePartners} active brands • ${activeBanners} active banners`,
    };
  }, [dataset, products, orders, partners, banners, retailers, inquiries]);

  const totalValue = useMemo(
    () => data.reduce((sum, item) => sum + item.value, 0),
    [data]
  );
  const maxValue = useMemo(
    () => Math.max(1, ...data.map((d) => d.value)),
    [data]
  );

  // Compute donut segments
  const donutRadius = 64;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSegments = useMemo(() => {
    const safeTotal = totalValue > 0 ? totalValue : 1;
    const segments: (ChartDatum & {
      idx: number;
      fraction: number;
      pct: number;
      dashLength: number;
      offset: number;
    })[] = [];
    let accumulated = 0;
    for (let idx = 0; idx < data.length; idx++) {
      const item = data[idx];
      const fraction = totalValue > 0 ? item.value / safeTotal : 0;
      const dashLength = fraction * donutCircumference;
      const offset = -accumulated;
      accumulated += dashLength;
      segments.push({
        ...item,
        idx,
        fraction,
        pct: totalValue > 0 ? Math.round(fraction * 100) : 0,
        dashLength,
        offset,
      });
    }
    return segments;
  }, [data, totalValue, donutCircumference]);

  const activeHover = hoveredIndex !== null ? data[hoveredIndex] : null;

  // Area / Line chart coordinates
  const areaWidth = 560;
  const areaHeight = 220;
  const padX = 36;
  const padTop = 24;
  const padBottom = 38;
  const usableW = areaWidth - padX * 2;
  const usableH = areaHeight - padTop - padBottom;

  const areaPoints = useMemo(() => {
    if (data.length === 0) return [];
    return data.map((d, i) => {
      const x =
        data.length === 1
          ? padX + usableW / 2
          : padX + (i / (data.length - 1)) * usableW;
      const y = padTop + usableH - (d.value / maxValue) * usableH;
      return { x, y, ...d, idx: i };
    });
  }, [data, maxValue, usableW, usableH]);

  const linePath = useMemo(() => {
    if (areaPoints.length === 0) return "";
    return areaPoints
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ");
  }, [areaPoints]);

  const areaFillPath = useMemo(() => {
    if (areaPoints.length === 0) return "";
    const first = areaPoints[0];
    const last = areaPoints[areaPoints.length - 1];
    const baseline = padTop + usableH;
    return `${linePath} L ${last.x.toFixed(1)} ${baseline} L ${first.x.toFixed(1)} ${baseline} Z`;
  }, [areaPoints, linePath, usableH]);

  const renderDonutCard = () => (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#14231A]">
            Distribution Share (Pie / Donut)
          </h3>
          <p className="text-[11px] text-slate-500">
            Hover any slice or legend item to inspect
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B7A4E]">
          {unitLabel}
        </span>
      </div>

      <div className="my-4 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
            <circle
              cx="90"
              cy="90"
              r={donutRadius}
              fill="transparent"
              stroke="#F1F5F9"
              strokeWidth="22"
            />
            {totalValue > 0 &&
              donutSegments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="90"
                  cy="90"
                  r={donutRadius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={hoveredIndex === seg.idx ? 26 : 22}
                  strokeDasharray={`${seg.dashLength} ${donutCircumference}`}
                  strokeDashoffset={seg.offset}
                  onMouseEnter={() => setHoveredIndex(seg.idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer transition-all duration-200"
                  style={{
                    opacity:
                      hoveredIndex === null || hoveredIndex === seg.idx ? 1 : 0.35,
                  }}
                />
              ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {activeHover ? activeHover.label : "Total"}
            </span>
            <span className="mt-0.5 text-xl font-extrabold text-[#14231A] tabular-nums">
              {activeHover
                ? dataset === "margins"
                  ? `${activeHover.value}%`
                  : dataset === "revenue"
                  ? `₹${activeHover.value.toFixed(0)}`
                  : activeHover.value
                : dataset === "margins"
                ? `${(totalValue / Math.max(1, data.length)).toFixed(1)}%`
                : dataset === "revenue"
                ? `₹${totalValue.toFixed(0)}`
                : totalValue}
            </span>
            <span className="text-[10px] font-medium text-[#1B7A4E]">
              {activeHover
                ? activeHover.secondary || unitLabel
                : dataset === "margins"
                ? "Avg Margin"
                : unitLabel}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2">
          {donutSegments.map((seg) => (
            <div
              key={seg.label}
              onMouseEnter={() => setHoveredIndex(seg.idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                hoveredIndex === seg.idx ? "bg-slate-100" : "hover:bg-slate-50"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate font-semibold text-[#14231A]">
                  {seg.label}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                <span className="font-bold text-[#14231A]">
                  {dataset === "margins"
                    ? `${seg.value}%`
                    : dataset === "revenue"
                    ? `₹${seg.value.toFixed(0)}`
                    : seg.value}
                </span>
                <span className="w-9 text-right text-[11px] font-medium text-slate-400">
                  {seg.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderBarCard = () => {
    const barSvgW = 560;
    const barSvgH = 230;
    const bPadX = 38;
    const bPadTop = 26;
    const bPadBottom = 42;
    const bUsableW = barSvgW - bPadX * 2;
    const bUsableH = barSvgH - bPadTop - bPadBottom;
    const slotW = data.length > 0 ? bUsableW / data.length : bUsableW;
    const colW = Math.min(44, Math.max(18, slotW * 0.56));

    return (
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#14231A]">
              Column Bar Graph
            </h3>
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          </div>
          {activeHover && (
            <span className="rounded-lg bg-[#14231A] px-2.5 py-1 text-[11px] font-semibold text-white">
              {activeHover.label}:{" "}
              {dataset === "revenue" ? `₹${activeHover.value.toFixed(2)}` : activeHover.value}
              {dataset === "margins" ? "%" : ""}
            </span>
          )}
        </div>

        <div className="mt-4 w-full overflow-x-auto">
          <svg viewBox={`0 0 ${barSvgW} ${barSvgH}`} className="w-full min-w-[420px]">
            {/* Horizontal Y-Axis Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((step) => {
              const y = bPadTop + bUsableH - step * bUsableH;
              const yLabel =
                dataset === "revenue"
                  ? `₹${Math.round(step * maxValue)}`
                  : dataset === "margins"
                  ? `${Math.round(step * maxValue)}%`
                  : `${Math.round(step * maxValue)}`;
              return (
                <g key={step}>
                  <line
                    x1={bPadX}
                    y1={y}
                    x2={barSvgW - bPadX}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray={step === 0 ? undefined : "4 4"}
                    strokeWidth="1"
                  />
                  <text
                    x={bPadX - 6}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#94A3B8"
                  >
                    {yLabel}
                  </text>
                </g>
              );
            })}

            {/* Vertical Columns */}
            {data.map((item, idx) => {
              const barH = item.value > 0 ? Math.max(6, (item.value / maxValue) * bUsableH) : 2;
              const x = bPadX + idx * slotW + (slotW - colW) / 2;
              const y = bPadTop + bUsableH - barH;
              const isHovered = hoveredIndex === idx;
              const valText =
                dataset === "margins"
                  ? `${item.value}%`
                  : dataset === "revenue"
                  ? `₹${item.value.toFixed(0)}`
                  : `${item.value}`;

              return (
                <g
                  key={item.label}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={colW}
                    height={barH}
                    rx="6"
                    fill={item.color}
                    opacity={hoveredIndex === null || isHovered ? 1 : 0.4}
                    className="transition-all duration-200"
                  />
                  <text
                    x={x + colW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#14231A"
                  >
                    {valText}
                  </text>
                  <text
                    x={x + colW / 2}
                    y={barSvgH - 14}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#475569"
                  >
                    {item.label.length > 10 ? `${item.label.slice(0, 9)}…` : item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  const renderAreaCard = () => (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#14231A]">
            Trend &amp; Curve View (Line / Area Graph)
          </h3>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
        </div>
        {activeHover && (
          <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-[#1B7A4E]">
            {activeHover.label}:{" "}
            {dataset === "revenue" ? `₹${activeHover.value.toFixed(2)}` : activeHover.value}
            {dataset === "margins" ? "%" : ""}
          </span>
        )}
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${areaWidth} ${areaHeight}`} className="w-full min-w-[440px]">
          <defs>
            <linearGradient id="cpaAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B7A4E" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#1B7A4E" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = padTop + usableH - step * usableH;
            const labelVal = Math.round(step * maxValue);
            return (
              <g key={step}>
                <line
                  x1={padX}
                  y1={y}
                  x2={areaWidth - padX}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {areaFillPath && <path d={areaFillPath} fill="url(#cpaAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#1B7A4E"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {areaPoints.map((pt) => {
            const isHovered = hoveredIndex === pt.idx;
            return (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredIndex(pt.idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 7 : 4.5}
                  fill="#FFFFFF"
                  stroke={pt.color}
                  strokeWidth={isHovered ? 3.5 : 2.5}
                />
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#14231A"
                >
                  {dataset === "margins"
                    ? `${pt.value}%`
                    : dataset === "revenue"
                    ? `₹${pt.value.toFixed(0)}`
                    : pt.value}
                </text>
                <text
                  x={pt.x}
                  y={areaHeight - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#475569"
                >
                  {pt.label.length > 12 ? `${pt.label.slice(0, 11)}…` : pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );

  return (
    <section className="space-y-4">
      {/* Analytics Header + View Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#14231A] sm:text-base">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{summaryNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dataset Switcher */}
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: "catalog", label: "Catalog" },
                { id: "orders", label: "Orders" },
                { id: "revenue", label: "Revenue ₹" },
                { id: "users", label: "Users / KYC" },
                { id: "margins", label: "Margins %" },
                { id: "operations", label: "Operations" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDataset(opt.id);
                  setHoveredIndex(null);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  dataset === opt.id
                    ? "bg-[#14231A] text-white shadow-2xs"
                    : "text-slate-600 hover:text-[#14231A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Chart Type Switcher */}
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: "split", label: "Split (Pie + Bar)" },
                { id: "all", label: "All Charts" },
                { id: "pie", label: "Pie Chart" },
                { id: "bar", label: "Bar Graph" },
                { id: "area", label: "Line / Area" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setChartMode(mode.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  chartMode === mode.id
                    ? "bg-[#1B7A4E] text-white shadow-2xs"
                    : "text-slate-600 hover:text-[#14231A]"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rendered Charts */}
      {chartMode === "all" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {renderDonutCard()}
            {renderBarCard()}
          </div>
          {renderAreaCard()}
        </div>
      )}
      {chartMode === "split" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {renderDonutCard()}
          {renderBarCard()}
        </div>
      )}
      {chartMode === "pie" && renderDonutCard()}
      {chartMode === "bar" && renderBarCard()}
      {chartMode === "area" && renderAreaCard()}

      {/* Always-Visible Orders, Revenue, Users & Catalog Snapshot */}
      {(() => {
        const totalRevenue = orders.reduce(
          (sum, o) => sum + (Number(o.grand_total) || 0),
          0
        );
        const deliveredRevenue = orders
          .filter((o) => o.status === "Delivered")
          .reduce((sum, o) => sum + (Number(o.grand_total) || 0), 0);
        const pendingOrdersCount = orders.filter(
          (o) => o.status === "Pending"
        ).length;
        const avgOrderVal =
          orders.length > 0 ? totalRevenue / orders.length : 0;

        const approvedUsers = retailers.filter(
          (r) => r.status === "Approved"
        ).length;
        const pendingUsers = retailers.filter(
          (r) => r.status === "Pending"
        ).length;
        const rejectedUsers = retailers.filter(
          (r) => r.status === "Rejected"
        ).length;

        const inStockCount = products.filter((p) => p.in_stock === 1).length;
        const outOfStockCount = products.length - inStockCount;
        const activePartnersCount = partners.filter(
          (p) => p.is_active === 1
        ).length;

        return (
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Orders & Revenue Breakdown */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Orders &amp; Revenue Summary
                </h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#1B7A4E]">
                  {orders.length} Orders
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-[#14231A] tabular-nums">
                  &#8377;{totalRevenue.toFixed(2)}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Avg &#8377;{avgOrderVal.toFixed(0)} / order
                </span>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Delivered Revenue</span>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    &#8377;{deliveredRevenue.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pending Orders</span>
                  <span className="font-bold text-[#C4A35A] tabular-nums">
                    {pendingOrdersCount} awaiting action
                  </span>
                </div>
              </div>
            </div>

            {/* Users / Retailers KYC Breakdown */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Users &amp; Retailers KYC
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#14231A]">
                  {retailers.length} Registered
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-[#14231A] tabular-nums">
                  {approvedUsers} Verified
                </span>
                <span className="text-[11px] font-semibold text-[#C4A35A]">
                  {pendingUsers} pending review
                </span>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Rejected Applications</span>
                  <span className="font-bold text-rose-600 tabular-nums">
                    {rejectedUsers}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Trade Inquiries</span>
                  <span className="font-bold text-[#1B7A4E] tabular-nums">
                    {inquiries.length} total ({inquiries.filter((i) => i.status === "New").length} new)
                  </span>
                </div>
              </div>
            </div>

            {/* Catalog & Partners Breakdown */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Catalog &amp; Brand Network
                </h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {products.length} SKUs
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-[#1B7A4E] tabular-nums">
                  {inStockCount} In Stock
                </span>
                <span className="text-[11px] font-semibold text-rose-600">
                  {outOfStockCount} out of stock
                </span>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Active Pharma Partners</span>
                  <span className="font-bold text-[#14231A] tabular-nums">
                    {activePartnersCount} / {partners.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Active Hero Banners</span>
                  <span className="font-bold text-[#14231A] tabular-nums">
                    {banners.filter((b) => b.is_active === 1).length} / {banners.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
