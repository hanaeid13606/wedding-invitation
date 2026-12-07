import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { detectDevice, recordVisit } from "@/lib/storage";

const VISITOR_COOKIE = "wedding_visitor_id";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { type?: string };
    const type = body.type === "envelope_open" ? "envelope_open" : "page_view";

    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
    let setNewCookie = false;

    if (!visitorId) {
      visitorId = crypto.randomUUID();
      setNewCookie = true;
    }

    const device = detectDevice(request.headers.get("user-agent"));
    await recordVisit({ type, visitorId, device });

    const res = NextResponse.json({ ok: true });
    if (setNewCookie) {
      const isHttps =
        request.headers.get("x-forwarded-proto") === "https" ||
        request.url.startsWith("https://");
      res.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
    return res;
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
