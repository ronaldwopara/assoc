import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { isUpgradeAuthenticated } from "@/lib/gallery-cms/auth";
import { DOCUMENTS_UPLOAD_FOLDER } from "@/lib/documents-cms/cloudinary";
import { contentTypeFromFilename, validateDocumentFile } from "@/lib/documents-cms/validate";

/**
 * Signs a direct browser → Cloudinary document upload, so files up to the
 * 25 MB limit never pass through our server (Vercel caps request bodies at
 * ~4.5 MB). Body: { filename, size, type, groupId }.
 */
export async function POST(request: Request) {
  if (!(await isUpgradeAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return NextResponse.json({ error: "Uploads aren't set up" }, { status: 500 });

  const body = (await request.json().catch(() => ({}))) as { filename?: unknown; size?: unknown; type?: unknown; groupId?: unknown };
  const filename = typeof body.filename === "string" && body.filename.trim() ? body.filename.trim() : "document.pdf";
  const invalid = validateDocumentFile({
    name: filename,
    size: Number(body.size) || 0,
    type: typeof body.type === "string" ? body.type : "",
  } as File);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const groupId = (typeof body.groupId === "string" ? body.groupId : "").trim().replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const folder = `${DOCUMENTS_UPLOAD_FOLDER}/${groupId}`;
  const publicId = `doc-${Date.now()}`;
  const timestamp = Math.round(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");
  return NextResponse.json({
    url: `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
    apiKey,
    timestamp,
    folder,
    publicId,
    signature,
    filename,
    contentType: contentTypeFromFilename(filename),
  });
}
