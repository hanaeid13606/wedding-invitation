import { NextResponse } from "next/server";
import { detectDevice, upsertRsvp } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      guests?: number;
      attending?: string;
    };

    const name = (body.name ?? "").trim();
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    const attending = body.attending === "no" ? "no" : "yes";
    const guests = Math.min(8, Math.max(1, Number(body.guests) || 1));
    const device = detectDevice(request.headers.get("user-agent"));

    const saved = await upsertRsvp({
      id: typeof body.id === "string" && body.id.trim() ? body.id.trim() : undefined,
      name,
      guests,
      attending,
      device,
    });

    return NextResponse.json({ rsvp: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save RSVP right now." },
      { status: 400 }
    );
  }
}
