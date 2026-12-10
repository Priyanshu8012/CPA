import crypto from "node:crypto";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { PHARMA_PARTNERS } from "@/data/partners";
import { PRODUCTS } from "@/data/products";

export function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyAdminPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

const globalForDb = globalThis as unknown as {
  cpaPool?: mysql.Pool;
  cpaInitialized?: Promise<void>;
};

export const DEFAULT_BANNERS = [
  {
    image: "/images/hero-banner.jpg",
    badge: "Authorized B2B Pharma Distributor \u2022 GSTIN: 09ABWPY2330C3ZA",
    titlePrefix: "Fast & Reliable ",
    titleHighlight: "Medicine Supply",
    titleSuffix: " for Chemists & Hospitals",
    description:
      "Chitranshu Pharmaceuticals delivers 100% genuine, batch-verified formulations from India's top 49+ pharma brands at competitive PTR rates.",
    primaryCtaLabel: "Browse Products Catalog",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Register as Retailer",
    secondaryCtaHref: "/register",
    shortLabel: "Distribution Hub",
  },
  {
    image: "/images/hero-banner-2.jpg",
    badge: "Digital B2B Pharmacy Portal \u2022 Live PTR & Stock",
    titlePrefix: "Smart Wholesale ",
    titleHighlight: "Ordering",
    titleSuffix: " for Modern Medical Stores",
    description:
      "Search by salt composition, compare MRP vs PTR margins, and place bulk pharmacy orders in seconds with transparent HSN-wise GST billing.",
    primaryCtaLabel: "Explore Catalog",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Download Retailer App",
    secondaryCtaHref: "/download-app",
    shortLabel: "Retailer Portal",
  },
  {
    image: "/images/hero-banner-3.jpg",
    badge: "WHO-GMP Quality Assured \u2022 Form 20B & 21B Verified",
    titlePrefix: "100% Genuine ",
    titleHighlight: "Formulations",
    titleSuffix: " from 49+ Leading Brands",
    description:
      "Direct stockist sourcing from Cipla, Lupin, Mankind, Micro Labs, Alkem, Glenmark & more \u2014 zero compromise on batch authenticity.",
    primaryCtaLabel: "View All Brands",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "About Our Agency",
    secondaryCtaHref: "/about",
    shortLabel: "Quality & Brands",
  },
  {
    image: "/images/hero-banner-4.jpg",
    badge: "Cold-Chain Logistics \u2022 2\u00B0C \u2013 8\u00B0C Monitored",
    titlePrefix: "Express ",
    titleHighlight: "Cold-Chain",
    titleSuffix: " & Same-Day Dispatch",
    description:
      "Dedicated temperature-controlled storage and rapid delivery for insulin, critical-care vials, and daily pharmacy replenishment.",
    primaryCtaLabel: "Shop Injections",
    primaryCtaHref: "/products?category=Injections",
    secondaryCtaLabel: "Bulk Inquiry",
    secondaryCtaHref: "/about",
    shortLabel: "Cold-Chain",
  },
  {
    image: "/images/hero-banner-5.jpg",
    badge: "Hospital & Institutional Supply \u2022 High Margins",
    titlePrefix: "Surgical, ",
    titleHighlight: "Diagnostics",
    titleSuffix: " & Critical Care Range",
    description:
      "Complete inventory of glucometers, test strips, sterile vials, ointments, and OTC wellness products at unbeatable wholesale prices.",
    primaryCtaLabel: "Surgical & Diagnostics",
    primaryCtaHref: "/products?category=Surgical+%26+Diagnostics",
    secondaryCtaLabel: "Chemist Login",
    secondaryCtaHref: "/login",
    shortLabel: "Hospital Supply",
  },
];

export const DEFAULT_SITE_SETTINGS: Record<string, string> = {
  company_name: "Chitranshu Pharmaceuticals Agency",
  phone: "+918299770727",
  email: "info@chitranshupharma.com",
  gstin: "09ABWPY2330C3ZA",
  address: "Nathupur Bhullanpur P.A.C Varanasi",
  about_headline: "Trusted pharmaceutical distribution for Varanasi & Purvanchal",
  about_description:
    "Chitranshu Pharmaceuticals Agency is a licensed wholesale house serving chemists, medical stores, hospitals, and clinics. We partner with leading manufacturers and run a disciplined supply chain so authentic tablets, capsules, liquids, injectables, and topical formulations reach your counter on time — with full GST documentation.",
  app_version: "v1.0.0",
  app_title: "Download CPA App for Wholesale Ordering",
  app_subtitle:
    "Fast bulk medicine ordering with live Strip & Box wholesale pricing directly for registered pharmacy counters in Varanasi & Purvanchal.",
};

export function getPool(): mysql.Pool {
  if (!globalForDb.cpaPool) {
    globalForDb.cpaPool = mysql.createPool({
      host: process.env.DB_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? "root",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_NAME ?? "cpa",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return globalForDb.cpaPool;
}

export async function ensureDatabaseReady(): Promise<mysql.Pool> {
  const pool = getPool();

  if (!globalForDb.cpaInitialized) {
    globalForDb.cpaInitialized = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS products (
          id VARCHAR(40) NOT NULL PRIMARY KEY,
          name VARCHAR(160) NOT NULL,
          composition VARCHAR(255) NOT NULL,
          manufacturer VARCHAR(120) NOT NULL,
          category VARCHAR(80) NOT NULL,
          pack_size VARCHAR(60) NOT NULL,
          mrp DECIMAL(10,2) NOT NULL,
          ptr DECIMAL(10,2) NOT NULL,
          gst_percent TINYINT NOT NULL DEFAULT 12,
          in_stock TINYINT(1) NOT NULL DEFAULT 1,
          featured TINYINT(1) NOT NULL DEFAULT 0,
          image VARCHAR(255) NOT NULL DEFAULT '/images/products/tablets.jpg',
          hsn_code VARCHAR(30) NOT NULL DEFAULT '30049099',
          batch_no VARCHAR(40) NOT NULL DEFAULT 'CP26A01',
          expiry_date VARCHAR(20) NOT NULL DEFAULT '12/2028',
          storage VARCHAR(255) NOT NULL DEFAULT 'Store below 25C in a cool, dry place.',
          prescription_required TINYINT(1) NOT NULL DEFAULT 1,
          scheme_offer VARCHAR(160) DEFAULT NULL,
          description TEXT,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id INT AUTO_INCREMENT PRIMARY KEY,
          order_ref VARCHAR(40) NOT NULL UNIQUE,
          shop_name VARCHAR(160) NOT NULL,
          phone VARCHAR(20) NOT NULL,
          address TEXT NOT NULL,
          notes TEXT,
          subtotal DECIMAL(10,2) NOT NULL,
          gst_total DECIMAL(10,2) NOT NULL,
          grand_total DECIMAL(10,2) NOT NULL,
          status ENUM('Pending','Confirmed','Dispatched','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
          courier_name VARCHAR(120) DEFAULT NULL,
          tracking_id VARCHAR(120) DEFAULT NULL,
          items_json JSON NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS retailers (
          id INT AUTO_INCREMENT PRIMARY KEY,
          pharmacy_name VARCHAR(160) NOT NULL,
          contact_person VARCHAR(120) NOT NULL,
          mobile VARCHAR(20) NOT NULL,
          email VARCHAR(160) DEFAULT NULL,
          drug_license VARCHAR(80) NOT NULL,
          gstin VARCHAR(30) DEFAULT NULL,
          address TEXT NOT NULL,
          status ENUM('Pending','Verified','Rejected','Blocked') NOT NULL DEFAULT 'Pending',
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS inquiries (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(160) NOT NULL,
          phone VARCHAR(20) NOT NULL,
          email VARCHAR(160) DEFAULT NULL,
          message TEXT NOT NULL,
          status ENUM('New','Contacted','Closed') NOT NULL DEFAULT 'New',
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS banners (
          id INT AUTO_INCREMENT PRIMARY KEY,
          image VARCHAR(255) NOT NULL,
          badge VARCHAR(200) NOT NULL,
          title_prefix VARCHAR(120) NOT NULL,
          title_highlight VARCHAR(120) NOT NULL,
          title_suffix VARCHAR(120) NOT NULL,
          description TEXT NOT NULL,
          primary_cta_label VARCHAR(80) NOT NULL,
          primary_cta_href VARCHAR(160) NOT NULL,
          secondary_cta_label VARCHAR(80) NOT NULL,
          secondary_cta_href VARCHAR(160) NOT NULL,
          short_label VARCHAR(60) NOT NULL,
          sort_order INT NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS partners (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(160) NOT NULL,
          logo_url VARCHAR(500) DEFAULT NULL,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          setting_key VARCHAR(80) NOT NULL PRIMARY KEY,
          setting_value TEXT NOT NULL,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS admins (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          email VARCHAR(160) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(40) NOT NULL DEFAULT 'Super Admin',
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Seed products
      const [prodRows] = await pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM products"
      );
      if (Number(prodRows[0]?.cnt ?? 0) === 0) {
        for (const p of PRODUCTS) {
          await pool.query(
            `INSERT INTO products (
              id, name, composition, manufacturer, category, pack_size,
              mrp, ptr, gst_percent, in_stock, featured, image,
              hsn_code, batch_no, expiry_date, storage, prescription_required,
              scheme_offer, description
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              p.id,
              p.name,
              p.composition,
              p.manufacturer,
              p.category,
              p.packSize,
              p.mrp,
              p.ptr,
              p.gstPercent,
              p.inStock ? 1 : 0,
              p.featured ? 1 : 0,
              p.image,
              p.hsnCode,
              p.batchNo,
              p.expiryDate,
              p.storage,
              p.prescriptionRequired ? 1 : 0,
              p.schemeOffer ?? null,
              p.description,
            ]
          );
        }
      }

      // Seed banners
      const [bannerRows] = await pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM banners"
      );
      if (Number(bannerRows[0]?.cnt ?? 0) === 0) {
        for (let i = 0; i < DEFAULT_BANNERS.length; i++) {
          const b = DEFAULT_BANNERS[i];
          await pool.query(
            `INSERT INTO banners (
              image, badge, title_prefix, title_highlight, title_suffix,
              description, primary_cta_label, primary_cta_href,
              secondary_cta_label, secondary_cta_href, short_label, sort_order, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [
              b.image,
              b.badge,
              b.titlePrefix,
              b.titleHighlight,
              b.titleSuffix,
              b.description,
              b.primaryCtaLabel,
              b.primaryCtaHref,
              b.secondaryCtaLabel,
              b.secondaryCtaHref,
              b.shortLabel,
              i + 1,
            ]
          );
        }
      }

      // Seed partners
      const [partnerRows] = await pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM partners"
      );
      if (Number(partnerRows[0]?.cnt ?? 0) === 0) {
        for (const partner of PHARMA_PARTNERS) {
          await pool.query(
            "INSERT INTO partners (name, logo_url, is_active) VALUES (?, ?, 1)",
            [partner.name, partner.logoUrl ?? null]
          );
        }
      }

      // Seed site_settings
      for (const [k, v] of Object.entries(DEFAULT_SITE_SETTINGS)) {
        await pool.query(
          "INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)",
          [k, v]
        );
      }

      // Seed default admin in admins table
      const [adminRows] = await pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM admins"
      );
      if (Number(adminRows[0]?.cnt ?? 0) === 0) {
        const defaultHash = hashAdminPassword("Admin@123");
        await pool.query(
          "INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, 'Super Admin', 1)",
          ["Chitranshu Admin", "admin@chitranshupharma.com", defaultHash]
        );
      }
    })().catch((err) => {
      globalForDb.cpaInitialized = undefined;
      throw err;
    });
  }

  await globalForDb.cpaInitialized;
  return pool;
}
