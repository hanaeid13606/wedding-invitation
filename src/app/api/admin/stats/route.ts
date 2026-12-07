import { NextResponse } from "next/server";
import { isAdminAuthenticated, isUsingDefaultPasscode } from "@/lib/adminAuth";
import { deleteRsvpById, getWeddingStats } from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, storageMode } = await getWeddingStats();
  const attendingRsvps = data.rsvps.filter((r) => r.attending === "yes");
  const declinedRsvps = data.rsvps.filter((r) => r.attending === "no");
  const totalConfirmedGuests = attendingRsvps.reduce((sum, r) => sum + (r.guests || 1), 0);

  // Build last 14 days array in chronological order
  const dailySeries: Array<{ date: string; count: number }> = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailySeries.push({
      date: key,
      count: data.dailyVisits[key] ?? 0,
    });
  }

  return NextResponse.json({
    summary: {
      totalPageViews: data.totalPageViews,
      uniqueVisitors: data.uniqueVisitorIds.length,
      totalEnvelopeOpens: data.totalEnvelopeOpens,
      attendingParties: attendingRsvps.length,
      declinedParties: declinedRsvps.length,
      totalConfirmedGuests,
    },
    dailySeries,
    rsvps: data.rsvps,
    recentVisits: data.recentVisits.slice(0, 30),
    storageMode,
    isDefaultPassword: isUsingDefaultPasscode(),
  });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing RSVP id" }, { status: 400 });
  }

  const removed = await deleteRsvpById(id);
  if (!removed) {
    return NextResponse.json({ error: "RSVP not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
