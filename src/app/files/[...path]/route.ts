import { readFile, stat } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { UPLOAD_ROOT, mimeOf } from "@/lib/files";

/* Serves uploaded product photos, news images and PDFs from UPLOAD_DIR. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const full = resolve(join(UPLOAD_ROOT, ...path));
  const type = mimeOf(full);
  if (!full.startsWith(UPLOAD_ROOT + sep) || !type) return new Response("Not found", { status: 404 });
  try {
    const [buf, st] = await Promise.all([readFile(full), stat(full)]);
    return new Response(new Uint8Array(buf), { headers: {
      "Content-Type": type, "Content-Length": String(st.size), "Last-Modified": st.mtime.toUTCString(),
      "Cache-Control": path[0] === "docs" ? "public, max-age=300" : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch { return new Response("Not found", { status: 404 }); }
}
