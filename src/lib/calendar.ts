import { WEDDING_CONFIG } from "@/config/wedding";

function formatUtcCompact(iso: string): string {
  const date = new Date(iso);
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function getGoogleCalendarUrl(): string {
  const { event, venue, invitation } = WEDDING_CONFIG;
  const start = formatUtcCompact(event.startIso);
  const end = formatUtcCompact(event.endIso);
  const details = `${invitation.englishInvite}\n\nDirections: ${venue.googleMapsUrl}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${start}/${end}`,
    details,
    location: venue.fullAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(): void {
  const { event, venue, couple } = WEDDING_CONFIG;
  const dtStamp = formatUtcCompact(new Date().toISOString());
  const dtStart = formatUtcCompact(event.startIso);
  const dtEnd = formatUtcCompact(event.endIso);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:wedding-${dtStart}@invitation.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `LOCATION:${escapeIcsText(venue.fullAddress)}`,
    `DESCRIPTION:${escapeIcsText(`${couple.partnerOne} & ${couple.partnerTwo} Wedding Celebration. Directions: ${venue.googleMapsUrl}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wedding-invitation.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
