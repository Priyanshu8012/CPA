import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chitranshu Pharmaceuticals | B2B Pharmacy Distribution & Wholesale",
  description:
    "B2B pharmaceutical distributor for chemists, hospitals, and clinics. Genuine stock, GST billing, Varanasi & Purvanchal. GSTIN: 09ABWPY2330C3ZA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] overflow-x-hidden font-sans">
        <SiteSettingsProvider>
          <AuthProvider>
            <CartProvider>
              <Suspense fallback={null}>
                <Header />
              </Suspense>
              <main className="flex-1 overflow-x-hidden">{children}</main>
              <Suspense fallback={null}>
                <Footer />
              </Suspense>
              <Suspense fallback={null}>
                <CartDrawer />
              </Suspense>
              <Suspense fallback={null}>
                <WhatsAppWidget />
              </Suspense>
            </CartProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
