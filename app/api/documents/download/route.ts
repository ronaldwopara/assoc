import { NextResponse } from "next/server";
import {
  documentPublicIdFromUrl,
  signedDocumentDownloadUrl,
} from "@/lib/documents-cms/cloudinary";

/**
 * Public download proxy for Cloudinary-hosted About Us documents.
 * Cloudinary blocks unsigned PDF/ZIP CDN delivery on this account, so this
 * sends the visitor to a short-lived signed download link (the file never
 * passes through our server, so big files aren't cut off at ~4.5 MB).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const urlParam = searchParams.get("url");
    const publicIdParam = searchParams.get("publicId");

    const publicId = publicIdParam?.trim()
      ? publicIdParam.trim()
      : urlParam
        ? documentPublicIdFromUrl(urlParam)
        : null;

    if (!publicId || !publicId.startsWith("asosc/docs/")) {
      return NextResponse.json({ error: "Invalid document" }, { status: 400 });
    }

    return NextResponse.redirect(signedDocumentDownloadUrl(publicId), 302);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Download failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
