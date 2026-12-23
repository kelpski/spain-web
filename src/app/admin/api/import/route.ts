import ExcelJS from "exceljs";
import { columnsFor, guessMapping, parseCsv } from "@/lib/admin/import-map";
import { getStaff } from "@/lib/admin/session";
import { vocabulary } from "@/lib/options";
const siteOf = (v: unknown) => (v === "italy" ? "italy" : "spain");
const ok = async () => { const s = await getStaff(); return s && (s.aal === "aal2" || (!s.isOwner && !s.factors.length)); };
const no = (error: string, status = 400) => Response.json({ error }, { status });
export async function GET(req: Request) {
  const site = siteOf(new URL(req.url).searchParams.get("site")), words = vocabulary(site);
  if (!(await ok())) return no("Sign in again.", 401);
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Properties"), help = wb.addWorksheet("Allowed values");
  ws.columns = columnsFor(site).map((c) => ({ header: c.label, key: c.key, width: Math.max(14, c.label.length + 4) })); ws.getRow(1).font = { bold: true }; ws.views = [{ state: "frozen", ySplit: 1 }];
  help.columns = [{ header: "Property type", width: 26 }, { header: "Condition", width: 22 }, { header: "Notes", width: 70 }]; help.getRow(1).font = { bold: true };
  const notes = ["Title is the only required column. Everything else can be added later.", "Separate features with a semicolon.", "Write “yes” under Price on request to hide the price.", "Every row becomes a draft. Nothing is published by an import."], t = Object.values(words.types), c = Object.values(words.conditions);
  for (let i = 0; i < t.length; i++) help.addRow([t[i], c[i] ?? "", notes[i] ?? ""]);
  return new Response(new Uint8Array(await wb.xlsx.writeBuffer() as ArrayBuffer), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="property-import-template.xlsx"', "Cache-Control": "no-store" } });
}
const cell = (v: ExcelJS.CellValue): string => { if (v == null) return ""; if (v instanceof Date) return v.toISOString().slice(0, 10); if (typeof v === "object") { if ("richText" in v) return v.richText.map((r) => r.text).join(""); if ("result" in v) return cell(v.result as ExcelJS.CellValue); if ("text" in v) return String(v.text); return ""; } return String(v); };
export async function POST(req: Request) {
  if (req.headers.get("origin") && new URL(req.headers.get("origin")!).host !== req.headers.get("host")) return no("Not allowed", 403);
  if (!(await ok())) return no("Sign in again.", 401);
  const form = await req.formData().catch(() => null), f = form?.get("file"); if (!(f instanceof File)) return no("Choose a file first."); if (f.size > 4 * 1024 * 1024) return no("The file is larger than 4 MB. Split it into smaller files.");
  let rows: string[][] = [];
  try {
    if (/\.xlsx$/i.test(f.name)) { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await f.arrayBuffer()); wb.worksheets[0]?.eachRow({ includeEmpty: false }, (r) => { if (rows.length <= 501) rows.push(Array.from({ length: Math.min(r.cellCount, 100) }, (_, i) => cell(r.getCell(i + 1).value))); }); rows = rows.filter((r) => r.some((x) => x.trim())); }
    else if (/\.(csv|txt)$/i.test(f.name)) { const b = await f.arrayBuffer(); let t = new TextDecoder("utf-8").decode(b); if (t.includes("\uFFFD")) t = new TextDecoder("windows-1252").decode(b); rows = parseCsv(t); }
    else return no("Use a CSV file or an Excel .xlsx file.");
  } catch { return no("This file couldn't be read. Save it again as .xlsx or CSV and try once more."); }
  if (rows.length < 2) return no("The file needs a row of column names and at least one property."); if (rows.length > 501) return no("One import can hold 500 properties. Split the file.");
  const headers = rows[0].map((h, i) => h.trim() || `Column ${i + 1}`).map((h, i, a) => (a.indexOf(h) === i ? h : `${h} (${i + 1})`));
  return Response.json({ headers, rows: rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""]))), mapping: guessMapping(headers, siteOf(form?.get("site"))) });
}
