"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import AdminImageField from "@/components/AdminImageField";
import AdminOverviewAnalytics from "@/components/AdminOverviewAnalytics";
import BrandLogo from "@/components/BrandLogo";
import { CATEGORIES } from "@/data/products";

type AdminTab =
  | "overview"
  | "products"
  | "images"
  | "banners"
  | "partners"
  | "divisions"
  | "salts"
  | "orders"
  | "retailers"
  | "inquiries"
  | "users"
  | "settings";

interface OverviewStats {
  totalProducts: number;
  inStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalRetailers: number;
  pendingRetailers: number;
  totalInquiries: number;
  openInquiries: number;
}

interface DbProduct {
  id: string;
  name: string;
  composition: string;
  manufacturer: string;
  category: string;
  pack_size: string;
  mrp: number;
  ptr: number;
  gst_percent: number;
  in_stock: number;
  batch_no: string;
  expiry_date: string;
  image: string;
}

interface DbBanner {
  id: number;
  image: string;
  badge: string;
  title_prefix: string;
  title_highlight: string;
  title_suffix: string;
  description: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  short_label: string;
  sort_order: number;
  is_active: number;
}

interface DbPartner {
  id: number;
  name: string;
  logo_url: string | null;
  bg_color?: string | null;
  is_active: number;
}

interface DbOrder {
  id: number;
  order_ref: string;
  shop_name: string;
  phone: string;
  address: string;
  notes?: string | null;
  subtotal?: number;
  gst_total?: number;
  grand_total: number;
  status: string;
  items_json?: unknown;
  salesman_id?: number | null;
  salesman_name?: string | null;
  created_at: string;
}

interface DbRetailer {
  id: number;
  pharmacy_name: string;
  contact_person: string;
  mobile: string;
  drug_license: string;
  gstin: string | null;
  address: string;
  status: string;
  created_at: string;
}

interface DbInquiry {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  status: string;
  created_at: string;
}

interface DbUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  company_name: string | null;
  is_active: number;
  created_at: string;
}

interface DbDivision {
  id: number;
  company_name: string | null;
  name: string;
  description: string | null;
  is_active: number;
}

interface DbSalt {
  id: number;
  name: string;
  description: string | null;
}

const ADMIN_SESSION_KEY = "cpa_admin_authenticated_v1";
const adminListeners = new Set<() => void>();

function subscribeAdminSession(cb: () => void) {
  adminListeners.add(cb);
  return () => {
    adminListeners.delete(cb);
  };
}

function getAdminSessionSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function setAdminSession(value: boolean) {
  try {
    if (value) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore sessionStorage errors
  }
  for (const listener of adminListeners) {
    listener();
  }
}

export default function AdminDashboardClient() {
  const adminLoggedIn = useSyncExternalStore(
    subscribeAdminSession,
    getAdminSessionSnapshot,
    () => false
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState("");
  const [toast, setToast] = useState("");

  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<DbOrder[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [banners, setBanners] = useState<DbBanner[]>([]);
  const [partners, setPartners] = useState<DbPartner[]>([]);
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [retailers, setRetailers] = useState<DbRetailer[]>([]);
  const [inquiries, setInquiries] = useState<DbInquiry[]>([]);
  const [users, setUsers] = useState<DbUser[]>([]);
  const [divisions, setDivisions] = useState<DbDivision[]>([]);
  const [salts, setSalts] = useState<DbSalt[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  const [newDivisionName, setNewDivisionName] = useState("");
  const [newDivisionCompany, setNewDivisionCompany] = useState("");
  const [newDivisionDesc, setNewDivisionDesc] = useState("");
  const [newSaltName, setNewSaltName] = useState("");
  const [newSaltDesc, setNewSaltDesc] = useState("");
  const [selectedOrderIds, setSelectedOrderIds] = useState<number[]>([]);
  const [bulkOrderStatus, setBulkOrderStatus] = useState("Confirmed");
  const [newUserForm, setNewUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "salesman",
    companyName: "",
    password: "",
  });

  const [productSearch, setProductSearch] = useState("");
  const [partnerSearch, setPartnerSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("All");
  const [orderSalesmanFilter, setOrderSalesmanFilter] = useState<string>("All");
  const [selectedOrder, setSelectedOrder] = useState<DbOrder | null>(null);

  // Product Add/Edit State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [newProd, setNewProd] = useState({
    name: "",
    composition: "",
    manufacturer: "",
    category: CATEGORIES[0].name as string,
    packSize: "",
    mrp: "",
    ptr: "",
    gstPercent: "12",
    batchNo: "CP26NEW",
    expiryDate: "12/2028",
    image: "/images/products/tablets.jpg",
  });
  const [savingProduct, setSavingProduct] = useState(false);

  // Banner Add/Edit State
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [editingBanner, setEditingBanner] = useState<DbBanner | null>(null);
  const [newBanner, setNewBanner] = useState({
    image: "/images/hero-banner.jpg",
    badge: "Chitranshu Pharmaceuticals \u2022 B2B Supply",
    titlePrefix: "",
    titleHighlight: "",
    titleSuffix: "",
    description: "",
    primaryCtaLabel: "Browse Products Catalog",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Contact Us",
    secondaryCtaHref: "/about",
    shortLabel: "",
  });

  // Partner Add/Edit State
  const [newPartnerName, setNewPartnerName] = useState("");
  const [newPartnerLogo, setNewPartnerLogo] = useState("");
  const [newPartnerBgColor, setNewPartnerBgColor] = useState("#ffffff");
  const [editingPartner, setEditingPartner] = useState<DbPartner | null>(null);
  const [uploadingPartnerId, setUploadingPartnerId] = useState<number | null>(null);

  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const loadAllData = useCallback(async () => {
    setDbError("");
    try {
      const [ovRes, prodRes, banRes, partRes, ordRes, retRes, inqRes, setRes, usrRes, divRes, saltRes] =
        await Promise.all([
          fetch("/api/admin/overview"),
          fetch("/api/products"),
          fetch("/api/banners"),
          fetch("/api/partners"),
          fetch("/api/orders"),
          fetch("/api/retailers"),
          fetch("/api/inquiries"),
          fetch("/api/settings"),
          fetch("/api/admin/users"),
          fetch("/api/admin/divisions"),
          fetch("/api/admin/salts"),
        ]);

      if (!ovRes.ok) {
        const errData = (await ovRes.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errData.error ||
          "Cannot connect to MySQL database `cpa`. Ensure MySQL is running."
        );
      }

      const ovData = (await ovRes.json()) as {
        stats: OverviewStats;
        recentOrders: DbOrder[];
      };
      const prodData = (await prodRes.json()) as { products: DbProduct[] };
      const banData = (await banRes.json()) as { banners: DbBanner[] };
      const partData = (await partRes.json()) as { partners: DbPartner[] };
      const ordData = (await ordRes.json()) as { orders: DbOrder[] };
      const retData = (await retRes.json()) as { retailers: DbRetailer[] };
      const inqData = (await inqRes.json()) as { inquiries: DbInquiry[] };
      const setData = (await setRes.json()) as {
        settings: Record<string, string>;
      };
      const usrData = usrRes.ok ? ((await usrRes.json()) as { users: DbUser[] }) : { users: [] };
      const divData = divRes.ok ? ((await divRes.json()) as { divisions: DbDivision[] }) : { divisions: [] };
      const saltData = saltRes.ok ? ((await saltRes.json()) as { salts: DbSalt[] }) : { salts: [] };

      setStats(ovData.stats);
      setRecentOrders(ovData.recentOrders ?? []);
      setProducts(prodData.products ?? []);
      setBanners(banData.banners ?? []);
      setPartners(partData.partners ?? []);
      setOrders(ordData.orders ?? []);
      setRetailers(retData.retailers ?? []);
      setInquiries(inqData.inquiries ?? []);
      setSiteSettings(setData.settings ?? {});
      setUsers(usrData.users ?? []);
      setDivisions(divData.divisions ?? []);
      setSalts(saltData.salts ?? []);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : "Failed to load admin data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!adminLoggedIn) return;
    let active = true;
    Promise.all([
      fetch("/api/admin/overview"),
      fetch("/api/products"),
      fetch("/api/banners"),
      fetch("/api/partners"),
      fetch("/api/orders"),
      fetch("/api/retailers"),
      fetch("/api/inquiries"),
      fetch("/api/settings"),
      fetch("/api/admin/users"),
      fetch("/api/admin/divisions"),
      fetch("/api/admin/salts"),
    ])
      .then(
        async ([ovRes, prodRes, banRes, partRes, ordRes, retRes, inqRes, setRes, usrRes, divRes, saltRes]) => {
          if (!active) return;
          if (!ovRes.ok) {
            const errData = (await ovRes.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(
              errData.error ||
              "Cannot connect to MySQL database `cpa`. Ensure MySQL is running."
            );
          }
          const ovData = (await ovRes.json()) as {
            stats: OverviewStats;
            recentOrders: DbOrder[];
          };
          const prodData = (await prodRes.json()) as { products: DbProduct[] };
          const banData = (await banRes.json()) as { banners: DbBanner[] };
          const partData = (await partRes.json()) as { partners: DbPartner[] };
          const ordData = (await ordRes.json()) as { orders: DbOrder[] };
          const retData = (await retRes.json()) as { retailers: DbRetailer[] };
          const inqData = (await inqRes.json()) as { inquiries: DbInquiry[] };
          const setData = (await setRes.json()) as {
            settings: Record<string, string>;
          };
          const usrData = usrRes.ok ? ((await usrRes.json()) as { users: DbUser[] }) : { users: [] };
          const divData = divRes.ok ? ((await divRes.json()) as { divisions: DbDivision[] }) : { divisions: [] };
          const saltData = saltRes.ok ? ((await saltRes.json()) as { salts: DbSalt[] }) : { salts: [] };
          if (!active) return;
          setStats(ovData.stats);
          setRecentOrders(ovData.recentOrders ?? []);
          setProducts(prodData.products ?? []);
          setBanners(banData.banners ?? []);
          setPartners(partData.partners ?? []);
          setOrders(ordData.orders ?? []);
          setRetailers(retData.retailers ?? []);
          setInquiries(inqData.inquiries ?? []);
          setSiteSettings(setData.settings ?? {});
          setUsers(usrData.users ?? []);
          setDivisions(divData.divisions ?? []);
          setSalts(saltData.salts ?? []);
          try {
            const savedTab = sessionStorage.getItem("cpa_admin_tab") as AdminTab | null;
            if (savedTab) {
              setActiveTab(savedTab);
              sessionStorage.removeItem("cpa_admin_tab");
            }
          } catch {
            // Ignore storage errors
          }
        }
      )
      .catch((err) => {
        if (!active) return;
        setDbError(
          err instanceof Error ? err.message : "Failed to load admin data."
        );
      });
    return () => {
      active = false;
    };
  }, [adminLoggedIn]);

  const handleAdminLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setAuthError("Please enter admin email and password.");
      return;
    }

    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || "Invalid admin credentials.");
        return;
      }
      setAdminSession(true);
    } catch {
      setAuthError("Could not reach server. Check MySQL & Next.js server.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminSession(false);
  };

  // --- PRODUCTS ---
  const handleToggleStock = async (prod: DbProduct) => {
    await fetch(`/api/products/${prod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: prod.in_stock !== 1 }),
    });
    showToast("Product stock updated");
    await loadAllData();
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    showToast("Product deleted");
    await loadAllData();
  };

  const handleCreateProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProd.name,
          composition: newProd.composition,
          manufacturer: newProd.manufacturer,
          category: newProd.category,
          packSize: newProd.packSize,
          mrp: Number(newProd.mrp),
          ptr: Number(newProd.ptr),
          gstPercent: Number(newProd.gstPercent),
          batchNo: newProd.batchNo,
          expiryDate: newProd.expiryDate,
          image: newProd.image,
        }),
      });
      if (res.ok) {
        setShowAddProduct(false);
        setNewProd({
          name: "",
          composition: "",
          manufacturer: "",
          category: CATEGORIES[0].name,
          packSize: "",
          mrp: "",
          ptr: "",
          gstPercent: "12",
          batchNo: "CP26NEW",
          expiryDate: "12/2028",
          image: "/images/products/tablets.jpg",
        });
        showToast("Product added to MySQL");
        await loadAllData();
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveEditProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;
    await fetch(`/api/products/${editingProduct.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingProduct.name,
        composition: editingProduct.composition,
        manufacturer: editingProduct.manufacturer,
        category: editingProduct.category,
        packSize: editingProduct.pack_size,
        mrp: Number(editingProduct.mrp),
        ptr: Number(editingProduct.ptr),
        gstPercent: Number(editingProduct.gst_percent),
        batchNo: editingProduct.batch_no,
        expiryDate: editingProduct.expiry_date,
        image: editingProduct.image,
      }),
    });
    setEditingProduct(null);
    showToast("Product updated in MySQL");
    await loadAllData();
  };

  // --- BANNERS ---
  const handleCreateBanner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBanner),
    });
    if (res.ok) {
      setShowAddBanner(false);
      setNewBanner({
        image: "/images/hero-banner.jpg",
        badge: "Chitranshu Pharmaceuticals \u2022 B2B Supply",
        titlePrefix: "",
        titleHighlight: "",
        titleSuffix: "",
        description: "",
        primaryCtaLabel: "Browse Products Catalog",
        primaryCtaHref: "/products",
        secondaryCtaLabel: "Contact Us",
        secondaryCtaHref: "/about",
        shortLabel: "",
      });
      showToast("Banner added");
      await loadAllData();
    }
  };

  const handleSaveEditBanner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingBanner) return;
    await fetch(`/api/banners/${editingBanner.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image: editingBanner.image,
        badge: editingBanner.badge,
        titlePrefix: editingBanner.title_prefix,
        titleHighlight: editingBanner.title_highlight,
        titleSuffix: editingBanner.title_suffix,
        description: editingBanner.description,
        primaryCtaLabel: editingBanner.primary_cta_label,
        primaryCtaHref: editingBanner.primary_cta_href,
        secondaryCtaLabel: editingBanner.secondary_cta_label,
        secondaryCtaHref: editingBanner.secondary_cta_href,
        shortLabel: editingBanner.short_label,
      }),
    });
    setEditingBanner(null);
    showToast("Banner updated");
    await loadAllData();
  };

  const handleToggleBanner = async (b: DbBanner) => {
    await fetch(`/api/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: b.is_active !== 1 }),
    });
    showToast("Banner visibility updated");
    await loadAllData();
  };

  const handleDeleteBanner = async (id: number) => {
    await fetch(`/api/banners/${id}`, { method: "DELETE" });
    showToast("Banner deleted");
    await loadAllData();
  };

  // --- PARTNERS ---
  const handleAddPartner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newPartnerName.trim()) return;
    const res = await fetch("/api/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPartnerName,
        logoUrl: newPartnerLogo,
        bgColor: newPartnerBgColor,
      }),
    });
    if (res.ok) {
      setNewPartnerName("");
      setNewPartnerLogo("");
      setNewPartnerBgColor("#ffffff");
      showToast("Partner added");
      await loadAllData();
    }
  };

  const handleSaveEditPartner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPartner) return;
    await fetch(`/api/partners/${editingPartner.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingPartner.name,
        logoUrl: editingPartner.logo_url ?? "",
        bgColor: editingPartner.bg_color ?? "#ffffff",
      }),
    });
    setEditingPartner(null);
    showToast("Partner updated");
    await loadAllData();
  };

  const handleQuickPartnerLogoUpload = async (
    partnerId: number,
    partnerName: string,
    file: File
  ) => {
    setUploadingPartnerId(partnerId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "partners");
      const upRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const upData = (await upRes.json()) as { url?: string };
      if (!upRes.ok || !upData.url) {
        showToast("Logo upload failed");
        return;
      }
      await fetch(`/api/partners/${partnerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl: upData.url }),
      });
      showToast(`Logo updated for ${partnerName}`);
      await loadAllData();
    } finally {
      setUploadingPartnerId(null);
    }
  };

  const handleTogglePartner = async (p: DbPartner) => {
    await fetch(`/api/partners/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: p.is_active !== 1 }),
    });
    showToast("Partner status updated");
    await loadAllData();
  };

  const handleDeletePartner = async (id: number) => {
    await fetch(`/api/partners/${id}`, { method: "DELETE" });
    showToast("Partner deleted");
    await loadAllData();
  };

  // --- ORDERS / RETAILERS / INQUIRIES ---
  const handleOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    showToast("Order status updated");
    await loadAllData();
  };

  const handleOrderSalesman = async (
    id: number,
    salesmanId: number | null,
    salesmanName: string | null
  ) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ salesmanId, salesmanName }),
    });
    showToast(salesmanName ? `Assigned to ${salesmanName}` : "Salesman unassigned");
    await loadAllData();
  };

  const handleRetailerStatus = async (id: number, status: string) => {
    await fetch(`/api/retailers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    showToast("Retailer KYC updated");
    await loadAllData();
  };

  const handleInquiryStatus = async (id: number, status: string) => {
    await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    showToast("Inquiry status updated");
    await loadAllData();
  };

  // --- SITE SETTINGS ---
  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: siteSettings }),
      });
      if (res.ok) {
        showToast("Site & About settings saved to MySQL!");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  if (!adminLoggedIn) {
    return (
      <div className="relative flex min-h-screen w-full items-center overflow-hidden bg-white">
        {/* Diagonal Navy Backdrop (Desktop) */}
        <div
          aria-hidden="true"
          style={{
            clipPath: "polygon(0 0, 58% 0, 38% 100%, 0 100%)",
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
          className="absolute inset-0 hidden bg-[#14231A] lg:block"
        />

        {/* Mobile/Tablet Top Navy Header */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-8 lg:grid-cols-12">
          {/* Left Editorial Brand Column */}
          <div className="rounded-3xl bg-[#14231A] p-8 text-white lg:col-span-6 lg:bg-transparent lg:p-0">
            <div className="inline-flex items-center gap-2.5">
              <BrandLogo variant="dark" />
            </div>

            <div className="mt-10 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              Admin Access
            </div>

            <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl">
              Manage products, orders, and partners in one clean workspace.
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
              Catalog inventory, hero banners, KYC verification, and wholesale
              dispatch &mdash; a quiet operations console for Chitranshu
              Pharmaceuticals.
            </p>
          </div>

          {/* Right Floating Login Card */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-8 shadow-[0_20px_50px_rgba(11,21,40,0.12)]">
              <div className="text-xl font-bold tracking-tight text-[#14231A]">
                CPA Admin.
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Use your admin credentials to access the dashboard.
              </p>

              {authError && (
                <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@chitranshupharma.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-3.5 py-2.5 text-sm text-[#14231A] placeholder:text-slate-400 focus:border-[#1B7A4E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-3.5 py-2.5 text-sm text-[#14231A] placeholder:text-slate-400 focus:border-[#1B7A4E] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="mt-2 w-full rounded-xl bg-[#14231A] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1B7A4E] disabled:opacity-60 transition-colors"
                >
                  {authLoading ? "Verifying..." : "Sign In"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.manufacturer.toLowerCase().includes(q) ||
      p.composition.toLowerCase().includes(q)
    );
  });

  const filteredPartners = partners.filter((p) => {
    const q = partnerSearch.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q);
  });

  const missingImageProducts = products.filter(
    (p) => !p.image || !p.image.startsWith("/storage/")
  );

  const navGroups: {
    heading: string;
    items: {
      id: AdminTab;
      label: string;
      count?: number;
      icon: AdminTab;
    }[];
  }[] = [
      {
        heading: "Overview",
        items: [{ id: "overview", label: "Dashboard Overview", icon: "overview" }],
      },
      {
        heading: "Sales & CRM",
        items: [
          { id: "orders", label: "Orders", count: orders.length, icon: "orders" },
          { id: "retailers", label: "Retailers KYC", count: retailers.length, icon: "retailers" },
          { id: "inquiries", label: "Applications / Inquiries", count: inquiries.length, icon: "inquiries" },
          { id: "users", label: "Users & Accounts", count: users.length, icon: "users" },
        ],
      },
      {
        heading: "Catalogue & CMS",
        items: [
          { id: "products", label: "Products", count: products.length, icon: "products" },
          { id: "images", label: "Image Fetcher", count: missingImageProducts.length, icon: "images" },
          { id: "partners", label: "Companies / Partners", count: partners.length, icon: "partners" },
          { id: "divisions", label: "Divisions", count: divisions.length, icon: "divisions" },
          { id: "salts", label: "Salts", count: salts.length, icon: "salts" },
          { id: "banners", label: "Hero Banners", count: banners.length, icon: "banners" },
        ],
      },
      {
        heading: "System",
        items: [
          { id: "settings", label: "Settings", icon: "settings" },
        ],
      },
    ];

  const activeTabLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label ??
    "Overview";

  const renderNavIcon = (icon: AdminTab) => {
    const cls = "h-4 w-4 shrink-0";
    switch (icon) {
      case "overview":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        );
      case "products":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
      case "banners":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case "partners":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case "orders":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        );
      case "retailers":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        );
      case "inquiries":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        );
      case "images":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case "divisions":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
          </svg>
        );
      case "salts":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6m-5 0v6.2a2 2 0 01-.3 1L4.6 18a2 2 0 001.7 3h11.4a2 2 0 001.7-3l-5.1-7.8a2 2 0 01-.3-1V3" />
          </svg>
        );
      case "users":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.4-1.9M17 20H7m10 0v-2c0-.7-.1-1.3-.4-1.9M7 20H2v-2a3 3 0 015.4-1.9M7 20v-2c0-.7.1-1.3.4-1.9m0 0a5 5 0 019.2 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case "settings":
        return (
          <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
    }
  };

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="border-b border-white/10 px-5 py-4">
        <BrandLogo variant="dark" />
        <p className="mt-1.5 text-[11px] font-medium text-slate-400">
          Operations Console
        </p>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400/80">
              {group.heading}
            </div>
            <div className="space-y-1">
              {group.items.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      onNavigate?.();
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all ${isActive
                      ? "bg-[#1B7A4E] text-white shadow-sm shadow-emerald-950/40"
                      : "text-slate-300 hover:bg-white/8 hover:text-white"
                      }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {renderNavIcon(tab.icon)}
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {typeof tab.count === "number" && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${isActive
                          ? "bg-white/20 text-white"
                          : "bg-white/10 text-slate-300"
                          }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleAdminLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 hover:text-white"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col bg-[#14231A] text-white border-r border-slate-800">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#14231A] text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {renderSidebarBody(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Right Column: Top Admin Header + Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="hidden sm:inline">CPA Workspace</span>
                <span className="hidden sm:inline">/</span>
                <span className="font-semibold text-[#1B7A4E] truncate">
                  {activeTabLabel}
                </span>
              </div>
              <h1 className="truncate text-base font-bold text-[#14231A] sm:text-lg">
                {activeTabLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveTab("products");
                setShowAddProduct(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B7A4E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#145C3B]"
            >
              <span>+ Add Product</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadAllData();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#14231A] transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <svg
                className={`h-3.5 w-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="hidden sm:inline">
                {loading ? "Refreshing..." : "Refresh"}
              </span>
            </button>
            <div className="hidden md:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14231A] text-[10px] font-bold text-white">
                SA
              </div>
              <span className="text-xs font-medium text-[#14231A]">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Main Admin Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">

          {dbError && (
            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <strong className="block text-sm">MySQL Connection Notice:</strong>
              {dbError}
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && stats && (
            <div className="space-y-6">
              {/* Top KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">
                    Total Revenue
                  </div>
                  <div className="mt-2 text-2xl font-bold text-[#14231A] tabular-nums">
                    &#8377;{stats.totalRevenue.toFixed(2)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Across {stats.totalOrders} orders
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">
                    Pending Orders
                  </div>
                  <div className="mt-2 text-2xl font-bold text-[#C4A35A] tabular-nums">
                    {stats.pendingOrders}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Awaiting dispatch or confirmation
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">
                    Products in Stock
                  </div>
                  <div className="mt-2 text-2xl font-bold text-[#14231A] tabular-nums">
                    {stats.inStockProducts}
                    <span className="ml-1 text-sm font-normal text-slate-400">
                      / {stats.totalProducts}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Active medicines in catalog
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">
                    Partners &amp; Chemists
                  </div>
                  <div className="mt-2 text-2xl font-bold text-[#1B7A4E] tabular-nums">
                    {partners.length}
                    <span className="ml-1.5 text-sm font-normal text-slate-400">
                      / {retailers.length} KYC
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {stats.pendingRetailers} pending KYC &bull; {stats.openInquiries} inquiries
                  </div>
                </div>
              </div>

              {/* Analytics & Charts */}
              <AdminOverviewAnalytics
                products={products}
                orders={orders}
                partners={partners}
                banners={banners}
                retailers={retailers}
                inquiries={inquiries}
              />

              {/* Bottom 2-Column Split */}
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#14231A]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-semibold text-[#1B7A4E] hover:underline"
                    >
                      View all &rarr;
                    </button>
                  </div>
                  {recentOrders.length === 0 ? (
                    <div className="mt-5 rounded-lg border border-dashed border-slate-200 bg-slate-50 py-8 text-center">
                      <p className="text-xs font-medium text-slate-600">
                        No orders yet
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        New orders from chemist shops will show up here.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 uppercase">
                            <th className="py-2 pr-4">Order Ref</th>
                            <th className="py-2 pr-4">Chemist Shop</th>
                            <th className="py-2 pr-4">Phone</th>
                            <th className="py-2 pr-4">Total</th>
                            <th className="py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {recentOrders.map((o) => (
                            <tr key={o.id} className="hover:bg-slate-50/80">
                              <td className="py-2.5 pr-4 font-bold text-[#14231A]">
                                {o.order_ref}
                              </td>
                              <td className="py-2.5 pr-4">{o.shop_name}</td>
                              <td className="py-2.5 pr-4 text-slate-500">{o.phone}</td>
                              <td className="py-2.5 pr-4 font-semibold">
                                &#8377;{Number(o.grand_total).toFixed(2)}
                              </td>
                              <td className="py-2.5">
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B7A4E]">
                                  {o.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Pending Queue */}
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="text-sm font-bold text-[#14231A]">
                    Pending Queue
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Items needing attention
                  </p>

                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-600">In-Stock Availability</span>
                        <span className="text-[#14231A]">
                          {stats.inStockProducts} / {stats.totalProducts} SKUs
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#1B7A4E]"
                          style={{
                            width: `${stats.totalProducts > 0
                              ? Math.round((stats.inStockProducts / stats.totalProducts) * 100)
                              : 0
                              }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/70">
                      <button
                        type="button"
                        onClick={() => setActiveTab("retailers")}
                        className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs hover:bg-slate-100/80"
                      >
                        <span className="font-medium text-slate-700">Pending KYC Retailers</span>
                        <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 font-bold text-yellow-800">
                          {stats.pendingRetailers}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("inquiries")}
                        className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs hover:bg-slate-100/80"
                      >
                        <span className="font-medium text-slate-700">Open Trade Inquiries</span>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                          {stats.openInquiries}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("banners")}
                        className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs hover:bg-slate-100/80"
                      >
                        <span className="font-medium text-slate-700">Active Hero Banners</span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-bold text-slate-800">
                          {banners.filter((b) => b.is_active === 1).length}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products in MySQL..."
                  className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-[#1B7A4E] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/api/products/export"
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    &#8595; Export CSV
                  </a>
                  <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    &#8593; Import CSV
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/products/import", {
                          method: "POST",
                          body: fd,
                        });
                        const data = (await res.json()) as { message?: string; error?: string };
                        showToast(data.message || data.error || "Import complete");
                        await loadAllData();
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct((p) => !p)}
                    className="rounded-xl bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                  >
                    {showAddProduct ? "Cancel" : "+ Add Product"}
                  </button>
                </div>
              </div>

              {showAddProduct && (
                <form
                  onSubmit={handleCreateProduct}
                  className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3"
                >
                  <input
                    required
                    placeholder="Medicine Name *"
                    value={newProd.name}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, name: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Salt Composition *"
                    value={newProd.composition}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, composition: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Manufacturer *"
                    value={newProd.manufacturer}
                    onChange={(e) =>
                      setNewProd((p) => ({
                        ...p,
                        manufacturer: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={newProd.category}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, category: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Pack Size (e.g. 10x10 Tabs) *"
                    value={newProd.packSize}
                    onChange={(e) =>
                      setNewProd((p) => ({ ...p, packSize: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      required
                      type="number"
                      step="0.01"
                      placeholder="MRP *"
                      value={newProd.mrp}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, mrp: e.target.value }))
                      }
                      className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      type="number"
                      step="0.01"
                      placeholder="PTR *"
                      value={newProd.ptr}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, ptr: e.target.value }))
                      }
                      className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <AdminImageField
                      folder="products"
                      label="Product Image"
                      placeholder="Image URL or upload product photo"
                      value={newProd.image}
                      onChange={(url) =>
                        setNewProd((p) => ({ ...p, image: url }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="rounded-xl bg-[#1B7A4E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                    >
                      {savingProduct ? "Saving..." : "Save to MySQL"}
                    </button>
                  </div>
                </form>
              )}

              {editingProduct && (
                <form
                  onSubmit={handleSaveEditProduct}
                  className="grid gap-3 rounded-2xl border-2 border-[#1B7A4E] bg-emerald-50/40 p-5 shadow-sm sm:grid-cols-3"
                >
                  <div className="sm:col-span-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#14231A]">
                      Editing: {editingProduct.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <input
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, name: e.target.value } : null
                      )
                    }
                    placeholder="Medicine Name"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={editingProduct.composition}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, composition: e.target.value } : null
                      )
                    }
                    placeholder="Composition"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={editingProduct.manufacturer}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, manufacturer: e.target.value } : null
                      )
                    }
                    placeholder="Manufacturer"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={editingProduct.pack_size}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, pack_size: e.target.value } : null
                      )
                    }
                    placeholder="Pack Size"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={editingProduct.mrp}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, mrp: Number(e.target.value) } : null
                      )
                    }
                    placeholder="MRP"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={editingProduct.ptr}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p ? { ...p, ptr: Number(e.target.value) } : null
                      )
                    }
                    placeholder="PTR"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <div className="sm:col-span-3">
                    <AdminImageField
                      folder="products"
                      label="Product Image"
                      placeholder="Image URL or upload product photo"
                      value={editingProduct.image}
                      onChange={(url) =>
                        setEditingProduct((p) =>
                          p ? { ...p, image: url } : null
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1B7A4E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                    >
                      Save Product Changes
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Medicine</th>
                      <th className="p-3.5">Manufacturer</th>
                      <th className="p-3.5">Pack</th>
                      <th className="p-3.5">PTR / MRP</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImage({
                                  src: p.image || "/images/products/tablets.jpg",
                                  title: p.name,
                                })
                              }
                              title="Click to preview image"
                              className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 cursor-zoom-in transition-transform hover:scale-105 hover:ring-2 hover:ring-[#1B7A4E]"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={p.image || "/images/products/tablets.jpg"}
                                alt={p.name}
                                className="h-10 w-10 object-cover"
                              />
                            </button>
                            <div>
                              <div className="font-bold text-[#14231A]">
                                {p.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {p.composition}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">{p.manufacturer}</td>
                        <td className="p-3.5">{p.pack_size}</td>
                        <td className="p-3.5">
                          <span className="font-bold text-[#14231A]">
                            &#8377;{Number(p.ptr).toFixed(2)}
                          </span>{" "}
                          <span className="text-slate-400 line-through">
                            &#8377;{Number(p.mrp).toFixed(2)}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => void handleToggleStock(p)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.in_stock === 1
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                              }`}
                          >
                            {p.in_stock === 1 ? "In Stock" : "Out of Stock"}
                          </button>
                        </td>
                        <td className="p-3.5 text-right space-x-3">
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="text-xs font-semibold text-[#1B7A4E] hover:underline"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            className="text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BANNERS TAB */}
          {activeTab === "banners" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddBanner((p) => !p)}
                  className="rounded-xl bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                >
                  {showAddBanner ? "Cancel" : "+ Add Hero Banner"}
                </button>
              </div>

              {showAddBanner && (
                <form
                  onSubmit={handleCreateBanner}
                  className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-2"
                >
                  <input
                    required
                    placeholder="Short Label (e.g. Festive Offer) *"
                    value={newBanner.shortLabel}
                    onChange={(e) =>
                      setNewBanner((b) => ({ ...b, shortLabel: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <AdminImageField
                    folder="banners"
                    required
                    placeholder="Image Path (e.g. /images/hero-banner.jpg) *"
                    value={newBanner.image}
                    onChange={(url) =>
                      setNewBanner((b) => ({ ...b, image: url }))
                    }
                  />
                  <input
                    placeholder="Badge Text"
                    value={newBanner.badge}
                    onChange={(e) =>
                      setNewBanner((b) => ({ ...b, badge: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    placeholder="Headline Prefix"
                    value={newBanner.titlePrefix}
                    onChange={(e) =>
                      setNewBanner((b) => ({
                        ...b,
                        titlePrefix: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Headline Highlight (Teal)"
                    value={newBanner.titleHighlight}
                    onChange={(e) =>
                      setNewBanner((b) => ({
                        ...b,
                        titleHighlight: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <textarea
                    placeholder="Banner Description"
                    value={newBanner.description}
                    onChange={(e) =>
                      setNewBanner((b) => ({
                        ...b,
                        description: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1B7A4E] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Save Banner
                    </button>
                  </div>
                </form>
              )}

              {editingBanner && (
                <form
                  onSubmit={handleSaveEditBanner}
                  className="grid gap-3 rounded-2xl border-2 border-[#1B7A4E] bg-emerald-50/40 p-5 shadow-sm sm:grid-cols-2"
                >
                  <div className="sm:col-span-2 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#14231A]">
                      Editing Banner: {editingBanner.short_label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingBanner(null)}
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <input
                    required
                    value={editingBanner.short_label}
                    onChange={(e) =>
                      setEditingBanner((b) =>
                        b ? { ...b, short_label: e.target.value } : null
                      )
                    }
                    placeholder="Short Label"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <AdminImageField
                    folder="banners"
                    required
                    placeholder="Image URL/Path"
                    value={editingBanner.image}
                    onChange={(url) =>
                      setEditingBanner((b) =>
                        b ? { ...b, image: url } : null
                      )
                    }
                  />
                  <input
                    value={editingBanner.badge}
                    onChange={(e) =>
                      setEditingBanner((b) =>
                        b ? { ...b, badge: e.target.value } : null
                      )
                    }
                    placeholder="Badge"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    value={editingBanner.title_prefix}
                    onChange={(e) =>
                      setEditingBanner((b) =>
                        b ? { ...b, title_prefix: e.target.value } : null
                      )
                    }
                    placeholder="Title Prefix"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={editingBanner.title_highlight}
                    onChange={(e) =>
                      setEditingBanner((b) =>
                        b ? { ...b, title_highlight: e.target.value } : null
                      )
                    }
                    placeholder="Title Highlight"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <textarea
                    value={editingBanner.description}
                    onChange={(e) =>
                      setEditingBanner((b) =>
                        b ? { ...b, description: e.target.value } : null
                      )
                    }
                    placeholder="Description"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                  />
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1B7A4E] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Save Banner Changes
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {banners.map((b) => (
                  <div
                    key={b.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow hover:shadow-md"
                  >
                    <div
                      className="group relative h-36 w-full cursor-zoom-in bg-slate-100"
                      onClick={() =>
                        setPreviewImage({
                          src: b.image || "/images/hero-banner.jpg",
                          title: b.short_label,
                        })
                      }
                      title="Click to preview banner image"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.image || "/images/hero-banner.jpg"}
                        alt={b.short_label}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#14231A]/70 via-transparent to-transparent" />
                      <div
                        className="absolute top-3 right-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => void handleToggleBanner(b)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                            b.is_active === 1
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-700/90 text-slate-200"
                          }`}
                        >
                          {b.is_active === 1 ? "Active" : "Hidden"}
                        </button>
                      </div>
                      <span className="absolute bottom-2.5 left-3 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#14231A]">
                        {b.short_label}
                      </span>
                      <span className="absolute right-3 bottom-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                        Click to Preview
                      </span>
                    </div>
                    <div className="space-y-2 p-4">
                      <div className="text-xs font-bold text-[#1B7A4E]">
                        {b.title_prefix}
                        {b.title_highlight}
                        {b.title_suffix}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {b.description}
                      </p>
                      <div className="flex justify-end gap-3 border-t border-slate-100 pt-2.5 text-xs">
                        <Link
                          href={`/admin/banners/${b.id}`}
                          className="font-semibold text-[#1B7A4E] hover:underline"
                        >
                          Edit Banner &amp; Image
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDeleteBanner(b.id)}
                          className="font-semibold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PARTNERS TAB */}
          {activeTab === "partners" && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddPartner}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4 space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Pharma Partner Name *
                  </label>
                  <input
                    required
                    placeholder="e.g. Cipla Ltd., Sun Pharma"
                    value={newPartnerName}
                    onChange={(e) => setNewPartnerName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-5">
                  <AdminImageField
                    folder="partners"
                    label="Partner Logo (Upload or URL)"
                    placeholder="Logo Image URL or click Upload"
                    value={newPartnerLogo}
                    onChange={setNewPartnerLogo}
                  />
                </div>
                <div className="sm:col-span-1 space-y-1.5">
                  <label
                    htmlFor="new-partner-bg"
                    className="block text-[11px] font-bold uppercase tracking-wide text-slate-500"
                    title="Background Color (Hex)"
                  >
                    Logo BG
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="new-partner-bg"
                      type="color"
                      value={newPartnerBgColor}
                      onChange={(e) => setNewPartnerBgColor(e.target.value)}
                      title="Pick a background color for the logo container"
                      className="h-9 w-12 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                  >
                    + Add Partner
                  </button>
                </div>
              </form>

              {editingPartner && (
                <form
                  onSubmit={handleSaveEditPartner}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-[#1B7A4E] bg-emerald-50/40 p-4"
                >
                  <input
                    required
                    value={editingPartner.name}
                    onChange={(e) =>
                      setEditingPartner((p) =>
                        p ? { ...p, name: e.target.value } : null
                      )
                    }
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <AdminImageField
                    folder="partners"
                    placeholder="Logo URL"
                    value={editingPartner.logo_url ?? ""}
                    onChange={(url) =>
                      setEditingPartner((p) =>
                        p ? { ...p, logo_url: url } : null
                      )
                    }
                    className="flex-1 min-w-64"
                  />
                  <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-2.5 py-1">
                    <span className="text-[11px] font-semibold text-slate-500">
                      BG:
                    </span>
                    <input
                      type="color"
                      value={editingPartner.bg_color || "#ffffff"}
                      onChange={(e) =>
                        setEditingPartner((p) =>
                          p ? { ...p, bg_color: e.target.value } : null
                        )
                      }
                      title="Logo Background Color"
                      className="h-7 w-9 rounded cursor-pointer border border-slate-200 p-0.5 bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPartner(null)}
                    className="text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                </form>
              )}

              <input
                type="search"
                value={partnerSearch}
                onChange={(e) => setPartnerSearch(e.target.value)}
                placeholder="Search partners..."
                className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs"
              />

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Brand Name</th>
                      <th className="p-3.5">Logo Preview</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPartners.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5 font-bold text-[#14231A]">
                          {p.name}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            {p.logo_url ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewImage({
                                      src: p.logo_url!,
                                      title: `${p.name} Logo`,
                                    })
                                  }
                                  title="Click to preview logo"
                                  style={{ backgroundColor: p.bg_color || "#ffffff" }}
                                  className="shrink-0 overflow-hidden rounded-lg border border-slate-200 p-1 cursor-zoom-in transition-transform hover:scale-105 hover:ring-2 hover:ring-[#1B7A4E]"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={p.logo_url}
                                    alt={p.name}
                                    className="h-7 w-12 object-contain"
                                  />
                                </button>
                                <span className="max-w-[160px] truncate text-[11px] text-slate-500">
                                  {p.logo_url}
                                </span>
                              </>
                            ) : (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                Text Badge
                              </span>
                            )}
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#1B7A4E] hover:bg-emerald-100">
                              <span>
                                {uploadingPartnerId === p.id
                                  ? "Uploading..."
                                  : p.logo_url
                                  ? "Change Logo"
                                  : "Upload Logo"}
                              </span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                                disabled={uploadingPartnerId === p.id}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    void handleQuickPartnerLogoUpload(p.id, p.name, file);
                                  }
                                  e.target.value = "";
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => void handleTogglePartner(p)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.is_active === 1
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                              }`}
                          >
                            {p.is_active === 1 ? "Active" : "Hidden"}
                          </button>
                        </td>
                        <td className="p-3.5 text-right space-x-3">
                          <Link
                            href={`/admin/partners/${p.id}`}
                            className="font-semibold text-[#1B7A4E] hover:underline"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleDeletePartner(p.id)}
                            className="font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === "orders" && (() => {
            const ORDER_STATUSES = ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"];
            const salesmenUsers = users.filter((u) => u.is_active === 1);
            const filteredOrders = orders.filter((o) => {
              const matchesStatus =
                orderStatusFilter === "All" || o.status === orderStatusFilter;
              const matchesSalesman =
                orderSalesmanFilter === "All" ||
                (orderSalesmanFilter === "Direct"
                  ? !o.salesman_name
                  : (o.salesman_name || "") === orderSalesmanFilter);
              const q = orderSearch.trim().toLowerCase();
              const matchesSearch =
                !q ||
                o.order_ref.toLowerCase().includes(q) ||
                o.shop_name.toLowerCase().includes(q) ||
                o.phone.toLowerCase().includes(q) ||
                (o.salesman_name || "").toLowerCase().includes(q);
              return matchesStatus && matchesSalesman && matchesSearch;
            });
            const nonCancelledTotal = filteredOrders
              .filter((o) => o.status !== "Cancelled")
              .reduce((acc, o) => acc + Number(o.grand_total || 0), 0);

            const exportCsv = () => {
              const header = ["Order Ref", "Shop/Customer", "Phone", "Address", "Salesman", "Total", "Status", "Date"];
              const rows = filteredOrders.map((o) => [
                o.order_ref,
                `"${String(o.shop_name).replace(/"/g, '""')}"`,
                o.phone,
                `"${String(o.address).replace(/"/g, '""')}"`,
                o.salesman_name || "Direct",
                Number(o.grand_total).toFixed(2),
                o.status,
                o.created_at,
              ]);
              const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "cpa-orders.csv";
              a.click();
              URL.revokeObjectURL(url);
            };

            return (
              <div className="space-y-4">
                {/* Summary & Export Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {filteredOrders.length} order(s) &middot; &#8377;
                    {nonCancelledTotal.toFixed(2)} value (excl. cancelled)
                  </p>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    &#8595; Export CSV
                  </button>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderStatusFilter("All")}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      orderStatusFilter === "All"
                        ? "border-[#14231A] bg-[#14231A] text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    All ({orders.length})
                  </button>
                  {ORDER_STATUSES.map((st) => {
                    const cnt = orders.filter((o) => o.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                          orderStatusFilter === st
                            ? "border-[#14231A] bg-[#14231A] text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                        }`}
                      >
                        {st} ({cnt})
                      </button>
                    );
                  })}
                </div>

                {/* Search + Salesman Filter */}
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-12">
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order Ref, Customer, Phone, Salesman..."
                    className="sm:col-span-6 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs focus:bg-white focus:outline-none"
                  />
                  <select
                    value={orderSalesmanFilter}
                    onChange={(e) => setOrderSalesmanFilter(e.target.value)}
                    className="sm:col-span-4 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold focus:bg-white focus:outline-none"
                  >
                    <option value="All">-- All Salesmen --</option>
                    <option value="Direct">Direct (Unassigned)</option>
                    {salesmenUsers.map((sm) => (
                      <option key={sm.id} value={sm.name}>
                        {sm.name} ({sm.role})
                      </option>
                    ))}
                  </select>
                  {(orderSearch || orderStatusFilter !== "All" || orderSalesmanFilter !== "All") && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSearch("");
                        setOrderStatusFilter("All");
                        setOrderSalesmanFilter("All");
                      }}
                      className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {selectedOrderIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#14231A] px-4 py-2.5 text-xs text-white shadow-md">
                    <span className="font-bold">{selectedOrderIds.length} selected</span>
                    <select
                      value={bulkOrderStatus}
                      onChange={(e) => setBulkOrderStatus(e.target.value)}
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-900"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/orders/bulk-status", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ ids: selectedOrderIds, status: bulkOrderStatus }),
                        });
                        setSelectedOrderIds([]);
                        showToast("Bulk status updated");
                        await loadAllData();
                      }}
                      className="rounded-lg bg-yellow-500 px-3 py-1 font-bold text-slate-950 hover:bg-yellow-400"
                    >
                      Apply Status
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderIds([])}
                      className="ml-auto text-slate-300 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                  {filteredOrders.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                      No orders match your filters.
                    </p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                        <tr>
                          <th className="p-3.5 w-8">
                            <input
                              type="checkbox"
                              checked={
                                filteredOrders.length > 0 &&
                                filteredOrders.every((o) => selectedOrderIds.includes(o.id))
                              }
                              onChange={(e) =>
                                setSelectedOrderIds(
                                  e.target.checked ? filteredOrders.map((o) => o.id) : []
                                )
                              }
                            />
                          </th>
                          <th className="p-3.5">Order</th>
                          <th className="p-3.5">Customer / Shop</th>
                          <th className="p-3.5">Salesman</th>
                          <th className="p-3.5">Total</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5">Date</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/70">
                            <td className="p-3.5">
                              <input
                                type="checkbox"
                                checked={selectedOrderIds.includes(o.id)}
                                onChange={(e) =>
                                  setSelectedOrderIds((prev) =>
                                    e.target.checked
                                      ? [...prev, o.id]
                                      : prev.filter((id) => id !== o.id)
                                  )
                                }
                              />
                            </td>
                            <td className="p-3.5 font-bold text-[#14231A]">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(o)}
                                className="hover:text-[#1B7A4E] hover:underline"
                              >
                                {o.order_ref}
                              </button>
                              {o.notes && (
                                <span
                                  title={o.notes}
                                  className="mt-1 block w-fit rounded border border-yellow-200 bg-yellow-100 px-1.5 py-0.5 text-[10px] font-bold text-yellow-800"
                                >
                                  Note
                                </span>
                              )}
                            </td>
                            <td className="p-3.5">
                              <div className="font-semibold text-[#14231A]">{o.shop_name}</div>
                              <div className="text-[11px] text-slate-500">{o.phone}</div>
                            </td>
                            <td className="p-3.5">
                              <select
                                value={o.salesman_name ?? ""}
                                onChange={(e) => {
                                  const name = e.target.value;
                                  const matched = salesmenUsers.find((u) => u.name === name);
                                  void handleOrderSalesman(
                                    o.id,
                                    matched ? matched.id : null,
                                    name || null
                                  );
                                }}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                  o.salesman_name
                                    ? "border-yellow-200 bg-yellow-50 text-yellow-900"
                                    : "border-slate-200 bg-slate-50 text-slate-500"
                                }`}
                              >
                                <option value="">Direct</option>
                                {salesmenUsers.map((sm) => (
                                  <option key={sm.id} value={sm.name}>
                                    {sm.name} ({sm.role})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="p-3.5 font-bold text-[#1B7A4E]">
                              &#8377;{Number(o.grand_total).toFixed(2)}
                            </td>
                            <td className="p-3.5">
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  void handleOrderStatus(o.id, e.target.value)
                                }
                                className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold"
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="p-3.5 whitespace-nowrap text-[11px] text-slate-500">
                              {new Date(o.created_at).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(o)}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-[#14231A] hover:bg-[#14231A] hover:text-white"
                              >
                                View
                              </button>
                              <Link
                                href={`/admin/orders/${o.id}/invoice`}
                                target="_blank"
                                className="inline-block rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                Invoice
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            );
          })()}

          {/* RETAILERS TAB */}
          {activeTab === "retailers" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
              {retailers.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No retailer registrations in database yet.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Pharmacy</th>
                      <th className="p-3.5">Contact</th>
                      <th className="p-3.5">Drug License / GSTIN</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">KYC Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {retailers.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3.5">
                          <div className="font-bold text-[#14231A]">
                            {r.pharmacy_name}
                          </div>
                          <div className="text-slate-500">{r.address}</div>
                        </td>
                        <td className="p-3.5">
                          <div>{r.contact_person}</div>
                          <div className="text-slate-500">{r.mobile}</div>
                        </td>
                        <td className="p-3.5 font-mono">
                          <div>{r.drug_license}</div>
                          {r.gstin && (
                            <div className="text-slate-500">{r.gstin}</div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B7A4E]">
                            {r.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleRetailerStatus(r.id, "Verified")
                            }
                            className="font-semibold text-emerald-700 hover:underline"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleRetailerStatus(r.id, "Rejected")
                            }
                            className="font-semibold text-rose-600 hover:underline"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* INQUIRIES TAB */}
          {activeTab === "inquiries" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
              {inquiries.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No B2B inquiries yet.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Sender</th>
                      <th className="p-3.5">Message</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td className="p-3.5">
                          <div className="font-bold text-[#14231A]">
                            {inq.name}
                          </div>
                          <div className="text-slate-500">{inq.phone}</div>
                        </td>
                        <td className="p-3.5 max-w-md">{inq.message}</td>
                        <td className="p-3.5">
                          <span className="rounded-full bg-yellow-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#A68B3D]">
                            {inq.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleInquiryStatus(inq.id, "Contacted")
                            }
                            className="font-semibold text-[#1B7A4E] hover:underline"
                          >
                            Contacted
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleInquiryStatus(inq.id, "Closed")
                            }
                            className="font-semibold text-slate-600 hover:underline"
                          >
                            Close
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ABOUT & SITE SETTINGS TAB */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newUserForm),
                  });
                  if (res.ok) {
                    setNewUserForm({
                      name: "",
                      email: "",
                      phone: "",
                      role: "salesman",
                      companyName: "",
                      password: "",
                    });
                    showToast("User created");
                    await loadAllData();
                  }
                }}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-6 sm:items-end"
              >
                <input
                  required
                  placeholder="Full Name *"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, name: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  required
                  type="email"
                  placeholder="Email *"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, email: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  placeholder="Phone"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, phone: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, role: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  <option value="salesman">Salesman</option>
                  <option value="retailer">Retailer</option>
                  <option value="biller">Biller</option>
                  <option value="mr">MR</option>
                </select>
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Password (min 6) *"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm((f) => ({ ...f, password: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                >
                  + Add User
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email / Phone</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Company</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="p-3.5 font-bold text-[#14231A]">{u.name}</td>
                      <td className="p-3.5">
                        <div className="font-medium text-slate-700">{u.email}</div>
                        <div className="text-[11px] text-slate-400">{u.phone || "—"}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600">{u.company_name || "—"}</td>
                      <td className="p-3.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            u.is_active === 1
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {u.is_active === 1 ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/users", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: u.id,
                                isActive: u.is_active !== 1,
                              }),
                            });
                            showToast("User status updated");
                            await loadAllData();
                          }}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {u.is_active === 1 ? "Disable" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {activeTab === "images" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h2 className="text-sm font-bold text-[#14231A]">
                  Product Image Fetcher / Missing Storage Images ({missingImageProducts.length})
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Products currently using category fallback images instead of dedicated `/storage/products/...` photos. Click Edit to upload a product image.
                </p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Company</th>
                      <th className="p-3.5">Current Image</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {missingImageProducts.slice(0, 50).map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5 font-bold text-[#14231A]">{p.name}</td>
                        <td className="p-3.5 text-slate-600">{p.manufacturer}</td>
                        <td className="p-3.5 text-[11px] text-slate-400">{p.image}</td>
                        <td className="p-3.5 text-right">
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="rounded-lg bg-[#1B7A4E] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#145C3B]"
                          >
                            Upload Image
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "divisions" && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newDivisionName.trim()) return;
                  const res = await fetch("/api/admin/divisions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newDivisionName,
                      companyName: newDivisionCompany,
                      description: newDivisionDesc,
                    }),
                  });
                  if (res.ok) {
                    setNewDivisionName("");
                    setNewDivisionCompany("");
                    setNewDivisionDesc("");
                    showToast("Division added");
                    await loadAllData();
                  }
                }}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-3 space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    Division Name *
                  </label>
                  <input
                    required
                    value={newDivisionName}
                    onChange={(e) => setNewDivisionName(e.target.value)}
                    placeholder="e.g. Cipla Respiratory"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    Company
                  </label>
                  <input
                    value={newDivisionCompany}
                    onChange={(e) => setNewDivisionCompany(e.target.value)}
                    placeholder="e.g. Cipla"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    Description
                  </label>
                  <input
                    value={newDivisionDesc}
                    onChange={(e) => setNewDivisionDesc(e.target.value)}
                    placeholder="Therapeutic focus..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                  >
                    + Add Division
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Division</th>
                      <th className="p-3.5">Company</th>
                      <th className="p-3.5">Description</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {divisions.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5 font-bold text-[#14231A]">{d.name}</td>
                        <td className="p-3.5 text-slate-700">{d.company_name || "—"}</td>
                        <td className="p-3.5 text-slate-500">{d.description || "—"}</td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/divisions?id=${d.id}`, { method: "DELETE" });
                              showToast("Division deleted");
                              await loadAllData();
                            }}
                            className="text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "salts" && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newSaltName.trim()) return;
                  const res = await fetch("/api/admin/salts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newSaltName,
                      description: newSaltDesc,
                    }),
                  });
                  if (res.ok) {
                    setNewSaltName("");
                    setNewSaltDesc("");
                    showToast("Salt added");
                    await loadAllData();
                  }
                }}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4 space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    Salt Name *
                  </label>
                  <input
                    required
                    value={newSaltName}
                    onChange={(e) => setNewSaltName(e.target.value)}
                    placeholder="e.g. Paracetamol"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-6 space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    Description
                  </label>
                  <input
                    value={newSaltDesc}
                    onChange={(e) => setNewSaltDesc(e.target.value)}
                    placeholder="Clinical description..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#1B7A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145C3B]"
                  >
                    + Add Salt
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3.5">Salt Name</th>
                      <th className="p-3.5">Description</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {salts.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5 font-bold text-[#14231A]">{s.name}</td>
                        <td className="p-3.5 text-slate-500">{s.description || "—"}</td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/salts?id=${s.id}`, { method: "DELETE" });
                              showToast("Salt deleted");
                              await loadAllData();
                            }}
                            className="text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Company Name
                  </label>
                  <input
                    value={siteSettings.company_name ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        company_name: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    GSTIN
                  </label>
                  <input
                    value={siteSettings.gstin ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({ ...s, gstin: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Phone Number
                  </label>
                  <input
                    value={siteSettings.phone ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({ ...s, phone: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Email Address
                  </label>
                  <input
                    value={siteSettings.email ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({ ...s, email: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Office Address
                </label>
                <input
                  value={siteSettings.address ?? ""}
                  onChange={(e) =>
                    setSiteSettings((s) => ({ ...s, address: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  About Page Headline
                </label>
                <input
                  value={siteSettings.about_headline ?? ""}
                  onChange={(e) =>
                    setSiteSettings((s) => ({
                      ...s,
                      about_headline: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Who We Are (About Description)
                </label>
                <textarea
                  rows={3}
                  value={siteSettings.about_description ?? ""}
                  onChange={(e) =>
                    setSiteSettings((s) => ({
                      ...s,
                      about_description: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    App Version
                  </label>
                  <input
                    value={siteSettings.app_version ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        app_version: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    App Section Title
                  </label>
                  <input
                    value={siteSettings.app_title ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        app_title: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    App Section Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={siteSettings.app_subtitle ?? ""}
                    onChange={(e) =>
                      setSiteSettings((s) => ({
                        ...s,
                        app_subtitle: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-xl bg-[#1B7A4E] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#145C3B] disabled:opacity-60"
                >
                  {savingSettings
                    ? "Saving..."
                    : "Save About & Site Settings"}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {selectedOrder && (() => {
        let items: { name?: string; packing?: string; company?: string; qty?: number; price?: number; unit?: string }[] = [];
        try {
          const parsed =
            typeof selectedOrder.items_json === "string"
              ? JSON.parse(selectedOrder.items_json)
              : selectedOrder.items_json;
          if (Array.isArray(parsed)) items = parsed;
        } catch {
          items = [];
        }
        const cleanPhone = selectedOrder.phone.replace(/\D/g, "");
        const waText = encodeURIComponent(
          `Hello ${selectedOrder.shop_name}, your order ${selectedOrder.order_ref} (₹${Number(selectedOrder.grand_total).toFixed(2)}) is currently: ${selectedOrder.status}. - Chitranshu Pharmaceuticals Agency`
        );
        return (
          <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#14231A]">
                    Order {selectedOrder.order_ref}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedOrder.shop_name} &bull; {selectedOrder.phone} &bull;{" "}
                    {selectedOrder.salesman_name ? `Salesman: ${selectedOrder.salesman_name}` : "Direct Order"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Close
                </button>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Packing</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3">Price</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-semibold text-[#14231A]">
                          {item.name || "Product"}
                          {item.company && (
                            <span className="block text-[10px] text-yellow-700">{item.company}</span>
                          )}
                        </td>
                        <td className="p-3 text-slate-500">{item.packing || "—"}</td>
                        <td className="p-3 text-center font-bold">
                          {item.qty ?? 1} {item.unit || ""}
                        </td>
                        <td className="p-3">&#8377;{Number(item.price ?? 0).toFixed(2)}</td>
                        <td className="p-3 text-right font-bold">
                          &#8377;{((item.qty ?? 1) * Number(item.price ?? 0)).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedOrder.notes && (
                <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-3.5 text-xs whitespace-pre-line text-slate-800">
                  <strong className="block text-yellow-900 mb-1">Order Notes / Verification:</strong>
                  {selectedOrder.notes}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="text-sm font-extrabold text-[#14231A]">
                  Grand Total: &#8377;{Number(selectedOrder.grand_total).toFixed(2)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {cleanPhone.length >= 10 && (
                    <a
                      href={`https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      WhatsApp Confirmation
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#14231A] hover:bg-slate-50"
                  >
                    Print Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {previewImage && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#14231A]">
                  {previewImage.title}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {previewImage.src}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-slate-100 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage.src}
                alt={previewImage.title}
                className="max-h-[68vh] max-w-full rounded-xl object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
