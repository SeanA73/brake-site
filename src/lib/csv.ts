/* Small CSV reader/writer (handles quotes, commas and line breaks inside quotes, UTF-8 BOM). */
export function parseCSV(text: string): { head: string[]; rows: Record<string, string>[] } {
  const rows: string[][] = [];
  let row: string[] = [], f = "", q = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  const clean = rows.filter((r) => r.some((x) => x.trim() !== ""));
  const head = (clean.shift() || []).map((h) => h.trim());
  return { head, rows: clean.map((r) => Object.fromEntries(head.map((h, j) => [h, (r[j] ?? "").trim()]))) };
}

export function toCSV(head: string[], rows: Record<string, unknown>[]): string {
  const cell = (v: unknown) => { const s = v == null ? "" : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return "﻿" + [head.join(","), ...rows.map((r) => head.map((h) => cell(r[h])).join(","))].join("\r\n") + "\r\n";
}

export const split = (v?: string | null) => (v ? v.split("|").map((s) => s.trim()).filter(Boolean) : []);
