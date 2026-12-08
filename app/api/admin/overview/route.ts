import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();

    const [prodStats] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN in_stock = 1 THEN 1 ELSE 0 END) AS inStock FROM products"
    );
    const [orderStats] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending, COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN grand_total ELSE 0 END), 0) AS revenue FROM orders"
    );
    const [retailerStats] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending FROM retailers"
    );
    const [inquiryStats] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS openCount FROM inquiries"
    );
    const [recentOrders] = await pool.query<RowDataPacket[]>(
      "SELECT id, order_ref, shop_name, phone, grand_total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 5"
    );

    return NextResponse.json({
      stats: {
        totalProducts: Number(prodStats[0]?.total ?? 0),
        inStockProducts: Number(prodStats[0]?.inStock ?? 0),
        totalOrders: Number(orderStats[0]?.total ?? 0),
        pendingOrders: Number(orderStats[0]?.pending ?? 0),
        totalRevenue: Number(orderStats[0]?.revenue ?? 0),
        totalRetailers: Number(retailerStats[0]?.total ?? 0),
        pendingRetailers: Number(retailerStats[0]?.pending ?? 0),
        totalInquiries: Number(inquiryStats[0]?.total ?? 0),
        openInquiries: Number(inquiryStats[0]?.openCount ?? 0),
      },
      recentOrders,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database connection failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
