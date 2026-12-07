import { id, type Guest } from "./wedding";
export const guestPath = (slug: string, guest: Guest) =>
  "/invite/" + slug + "?guest=" + encodeURIComponent(guest.token ?? guest.id);
export function csvRows(source: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (char === '"') {
      if (quoted && source[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (quoted || !cell) quoted = !quoted;
      else cell += char;
    } else if (!quoted && (char === "," || char === "\n" || char === "\r")) {
      row.push(cell);
      cell = "";
      if (char !== ",") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
        if (char === "\r" && source[index + 1] === "\n") index++;
      }
    } else cell += char;
  }
  if (quoted) throw new Error("An unclosed quote was found in the CSV.");
  if (row.length || cell) rows.push([...row, cell]);
  return rows;
}
export const guestColumns = [
  "Name",
  "Email",
  "Group",
  "Side",
  "Party size",
  "Assigned events",
  "RSVP",
  "Meal",
  "Accommodation",
  "Travel",
  "Greeting",
  "Confirmed events",
  "Note",
];
export const guestCsv = (guests: Guest[]) =>
  [
    guestColumns,
    ...guests.map((row) => [
      row.name,
      row.email,
      row.group ?? "",
      row.side ?? "Both",
      String(row.invited ?? row.party),
      (row.access ?? []).join("|"),
      row.status,
      row.meal ?? "",
      row.accommodation ?? "",
      row.travel ?? "",
      row.greeting ?? "",
      row.events.join("|"),
      row.note ?? "",
    ]),
  ]
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            (/^[\s]*[=+@-]/.test(value) ? "'" : "") +
            value.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
export function importGuests(
  source: string,
  existing: Guest[],
  eventIds: string[],
) {
  const [headers, ...rows] = csvRows(source.replace(/^\uFEFF/, ""));
  if (!headers || !rows.length)
    throw new Error("Add at least one guest to the CSV.");
  const columns = headers.map((item) => item.trim().toLowerCase());
  if (!columns.includes("name") || !columns.includes("email"))
    throw new Error("The CSV needs Name and Email columns.");
  if (rows.length > 500)
    throw new Error("Import up to 500 guest records at a time.");
  const guests = new Map(existing.map((row) => [row.email.toLowerCase(), row]));
  let count = 0;
  let skipped = 0;
  for (const row of rows) {
    const get = (key: string) => row[columns.indexOf(key)]?.trim() ?? "";
    const name = get("name").slice(0, 90);
    const email = get("email").toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      skipped++;
      continue;
    }
    const previous = guests.get(email);
    const side = get("side");
    const invited = Math.max(
      1,
      Math.min(
        12,
        Math.round(Number(get("party size")) || previous?.invited || 1),
      ),
    );
    const filterEvents = (value: string) =>
      value.split("|").filter((event) => eventIds.includes(event));
    const response = get("rsvp");
    guests.set(email, {
      id: previous?.id ?? id(),
      token: previous?.token ?? id(),
      name,
      email,
      side: side === "Bride" || side === "Groom" ? side : "Both",
      group: get("group"),
      greeting: get("greeting"),
      invited,
      status:
        response === "Confirmed" || response === "Declined"
          ? response
          : (previous?.status ?? "Awaiting"),
      party: previous?.party ?? invited,
      access: columns.includes("assigned events")
        ? filterEvents(get("assigned events"))
        : previous?.access,
      events: columns.includes("confirmed events")
        ? filterEvents(get("confirmed events"))
        : (previous?.events ?? []),
      meal: get("meal"),
      accommodation: get("accommodation"),
      travel: get("travel"),
      note: get("note"),
      opens: previous?.opens,
    });
    count++;
  }
  return { guests: [...guests.values()], count, skipped };
}
