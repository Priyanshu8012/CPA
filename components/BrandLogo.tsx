import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandEmblem({
  className = "h-10 w-auto",
  padded = false,
}: {
  className?: string;
  padded?: boolean;
}) {
  const img = (
    <Image
      src="/cpa_logo_blue.png"
      alt="Chitranshu Pharmaceuticals Logo"
      width={56}
      height={40}
      className={`${className} object-contain shrink-0`}
      priority
    />
  );

  if (padded) {
    return (
      <div className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 shadow-2xs">
        {img}
      </div>
    );
  }

  return img;
}

export default function BrandLogo({
  variant = "light",
  compact = false,
}: BrandLogoProps) {
  const titleColor = variant === "dark" ? "text-white" : "text-[#0B1528]";

  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
      <BrandEmblem
        className={compact ? "h-8 w-auto" : "h-10 w-auto"}
        padded={variant === "dark"}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`${
            compact ? "text-base" : "text-[17px] sm:text-[20px]"
          } font-extrabold tracking-tight ${titleColor} group-hover:text-[#0D9488] transition-colors`}
        >
          Chitranshu
        </span>
        <span className="text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.14em] text-[#D97706] uppercase mt-0.5">
          PHARMACEUTICALS
        </span>
      </div>
    </Link>
  );
}
