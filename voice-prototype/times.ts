// Calendar location keys and zone identifiers are traced in DOCS.md.
export const zones: Record<string, string> = {
  Melbourne: "Australia/Melbourne",
  Shanghai: "Asia/Shanghai",
  Suzuka: "Asia/Tokyo",
  Miami: "America/New_York",
  Montreal: "America/Toronto",
  "Monte Carlo": "Europe/Monaco",
  Barcelona: "Europe/Madrid",
  Spielberg: "Europe/Vienna",
  Silverstone: "Europe/London",
  Spa: "Europe/Brussels",
  Budapest: "Europe/Budapest",
  Zandvoort: "Europe/Amsterdam",
  Monza: "Europe/Rome",
  Madrid: "Europe/Madrid",
  Baku: "Asia/Baku",
  Sepang: "Asia/Kuala_Lumpur",
  "Marina Bay": "Asia/Singapore",
  Austin: "America/Chicago",
  "Mexico City": "America/Mexico_City",
  "São Paulo": "America/Sao_Paulo",
  "Las Vegas": "America/Los_Angeles",
  Lusail: "Asia/Qatar",
  "Abu Dhabi": "Asia/Dubai",
};

export function calendarDay(date: Date, timeZone: string) {
  return date.toLocaleDateString("en-US", {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function clock(date: Date, timeZone: string) {
  return date
    .toLocaleTimeString("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
}

export function speakTime(
  location: string,
  instant: string,
  end?: string,
  includeUtc = false,
) {
  const zone = zones[location];
  if (!zone) throw Error("Unmapped venue");
  const start = new Date(instant);
  const day = calendarDay(start, zone);
  let text = `${day}, ${clock(start, zone)}`;
  if (end) {
    const finish = new Date(end);
    const lastDay = calendarDay(finish, zone);
    text += ` to ${day === lastDay ? "" : `${lastDay}, `}${clock(finish, zone)}`;
  }
  text += ` ${location} time`;
  if (includeUtc) {
    const utc = start.toLocaleTimeString("en-GB", {
      timeZone: "UTC",
      hour: "2-digit",
      minute: "2-digit",
    });
    text += `, which is ${utc} UTC on ${calendarDay(start, "UTC")}`;
  }
  return text;
}
