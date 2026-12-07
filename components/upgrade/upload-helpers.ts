/**
 * Shared by the Upgrade editors. Our host rejects uploads over ~4.5 MB, so
 * photos are shrunk in the browser first, and documents go straight to
 * Cloudinary instead of through our server.
 */

export const UPLOAD_LIMIT = 4 * 1024 * 1024;

export const TOO_BIG = "That photo is too big to upload. Try a smaller copy, or a screenshot of it.";
export const NO_CONNECTION = "That couldn't be uploaded. Check your connection and try again.";

/**
 * Big photos are resized to 2400px JPEGs before uploading. Photos the browser
 * can't open (iPhone HEIC on Windows) are sent as they are; the server hands
 * those to Cloudinary to convert.
 */
export async function shrinkForUpload(file: File): Promise<File> {
  if (file.size <= UPLOAD_LIMIT) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

/**
 * Posts a photo to one of our upload routes: shrinks it first, and turns
 * failures into a sentence staff can act on (thrown as an Error).
 */
export async function postPhoto<T extends { error?: string }>(url: string, picked: File, fields: Record<string, string> = {}): Promise<T> {
  const file = await shrinkForUpload(picked);
  if (file.size > UPLOAD_LIMIT) throw new Error(TOO_BIG);
  const form = new FormData();
  form.append("file", file);
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", body: form });
  } catch {
    throw new Error(NO_CONNECTION);
  }
  const body = (await res.json().catch(() => ({}))) as T;
  if (!res.ok) {
    if (body.error) console.error("[upload]", body.error);
    // Our own checks (wrong file type, etc.) are worded for staff; anything else isn't.
    throw new Error(res.status === 413 ? TOO_BIG : res.status === 400 && body.error ? body.error : "That photo couldn't be uploaded. Try another one, or try again.");
  }
  return body;
}
