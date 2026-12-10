import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select a CSV file." }, { status: 400 });
    }
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return NextResponse.json({ error: "CSV file has no data rows." }, { status: 400 });
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idx = (name: string) => headers.indexOf(name);
    const nameIdx = idx("name");
    if (nameIdx === -1) {
      return NextResponse.json({ error: "CSV must include a 'name' column." }, { status: 400 });
    }

    const pool = await ensureDatabaseReady();
    let imported = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const name = cols[nameIdx]?.trim();
      if (!name) continue;

      const id = (idx("id") >= 0 ? cols[idx("id")] : "") || `cp-${Date.now().toString().slice(-6)}-${i}`;
      const composition = (idx("composition") >= 0 ? cols[idx("composition")] : "") || name;
      const manufacturer = (idx("manufacturer") >= 0 ? cols[idx("manufacturer")] : "") || "Chitranshu Pharma";
      const category = (idx("category") >= 0 ? cols[idx("category")] : "") || "Tablets & Capsules";
      const packSize = (idx("pack_size") >= 0 ? cols[idx("pack_size")] : "") || "1x10";
      const mrp = Number(idx("mrp") >= 0 ? cols[idx("mrp")] : 100) || 100;
      const ptr = Number(idx("ptr") >= 0 ? cols[idx("ptr")] : mrp * 0.72) || mrp * 0.72;
      const gst = Number(idx("gst_percent") >= 0 ? cols[idx("gst_percent")] : 12) === 5 ? 5 : 12;
      const hsn = (idx("hsn_code") >= 0 ? cols[idx("hsn_code")] : "") || "30049099";
      const image = (idx("image") >= 0 ? cols[idx("image")] : "") || "/images/products/tablets.jpg";

      await pool.query(
        `INSERT INTO products (id, name, composition, manufacturer, category, pack_size, mrp, ptr, gst_percent, in_stock, image, hsn_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           composition = VALUES(composition),
           manufacturer = VALUES(manufacturer),
           category = VALUES(category),
           pack_size = VALUES(pack_size),
           mrp = VALUES(mrp),
           ptr = VALUES(ptr),
           gst_percent = VALUES(gst_percent),
           hsn_code = VALUES(hsn_code)`,
        [id, name, composition, manufacturer, category, packSize, mrp, ptr, gst, image, hsn]
      );
      imported++;
    }

    return NextResponse.json({ message: `Imported ${imported} product(s).`, imported });
  } catch (err) {
    const message = err instanceof Error ? err.message : "CSV import failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
