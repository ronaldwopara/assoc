import { NextResponse } from "next/server";
import { syncEventForms } from "@/lib/event-forms";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/**
 * Copies new event Google Form responses in (confirmation email + staff
 * notification for each). Called every few minutes by the GitHub Actions
 * workflow .github/workflows/event-forms.yml, since Vercel Hobby crons only run daily.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await syncEventForms();
    return NextResponse.json({ ok: true, copied: result.copied, errors: result.errors });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Sync failed" }, { status: 500 });
  }
}
