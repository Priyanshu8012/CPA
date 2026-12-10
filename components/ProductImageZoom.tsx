"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";

interface ProductImageZoomProps {
  src: string;
  alt: string;
  marginPercent: number;
  inStock: boolean;
}

export default function ProductImageZoom({
  src,
  alt,
  marginPercent,
  inStock,
}: ProductImageZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [lensPos, setLensPos] = useState({ left: 0, top: 0 });

  const LENS_SIZE = 120;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    const clampedX = Math.max(0, Math.min(rect.width, relX));
    const clampedY = Math.max(0, Math.min(rect.height, relY));

    const percentX = (clampedX / rect.width) * 100;
    const percentY = (clampedY / rect.height) * 100;

    const lensLeft = Math.max(
      0,
      Math.min(rect.width - LENS_SIZE, clampedX - LENS_SIZE / 2)
    );
    const lensTop = Math.max(
      0,
      Math.min(rect.height - LENS_SIZE, clampedY - LENS_SIZE / 2)
    );

    setCoords({ x: percentX, y: percentY });
    setLensPos({ left: lensLeft, top: lensTop });
  };

  return (
    <div className="relative">
      {/* Main Product Image Box */}
      <div
        ref={containerRef}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={handleMouseMove}
        className="relative h-80 w-full cursor-crosshair overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-slate-100/70 sm:h-96 select-none"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-contain p-6 pointer-events-none"
        />

        {/* Top Badges */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#14231A]/90 px-3 py-1 text-xs font-semibold text-yellow-300">
            {marginPercent}% Retailer Margin
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              inStock
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                inStock ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* Square Hover Lens */}
        {isHovering && (
          <div
            aria-hidden="true"
            style={{
              width: `${LENS_SIZE}px`,
              height: `${LENS_SIZE}px`,
              left: `${lensPos.left}px`,
              top: `${lensPos.top}px`,
            }}
            className="pointer-events-none absolute z-20 hidden rounded-lg border border-slate-500/70 bg-white/30 shadow-lg ring-1 ring-white/60 lg:block"
          />
        )}

        {/* Hover Hint */}
        {!isHovering && (
          <div className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-xs ring-1 ring-slate-200 lg:inline-flex">
            <svg
              className="h-3.5 w-3.5 text-[#1B7A4E]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            Hover to zoom
          </div>
        )}
      </div>

      {/* Amazon/Flipkart-Style Square Zoom Preview Box */}
      {isHovering && (
        <div
          aria-hidden="true"
          style={{
            backgroundImage: `url(${src})`,
            backgroundSize: "240%",
            backgroundPosition: `${coords.x}% ${coords.y}%`,
            backgroundRepeat: "no-repeat",
          }}
          className="pointer-events-none absolute left-[calc(100%+1.25rem)] top-0 z-40 hidden h-96 w-96 rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-900/5 lg:block"
        />
      )}
    </div>
  );
}
