import type { WeddingEvent } from "./wedding";

export const maxPilotPhotos = 15;
export const pilotPhotoPrefix = "data:image/webp;base64,";

export type PilotPhoto = { id: string; name: string; src: string };
export type PilotWedding = {
  version: 1;
  sample: boolean;
  firstName: string;
  secondName: string;
  date: string;
  city: string;
  message: string;
  events: WeddingEvent[];
  photos: PilotPhoto[];
};

export const emptyPilot: PilotWedding = {
  version: 1,
  sample: false,
  firstName: "",
  secondName: "",
  date: "",
  city: "",
  message: "",
  events: [],
  photos: [],
};

export function isPilotDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.valueOf()) &&
    date.toISOString().startsWith(value + "T")
  );
}

export function pilotProblems(wedding: PilotWedding) {
  const problems: string[] = [];
  if (!wedding.firstName.trim() || !wedding.secondName.trim())
    problems.push("Enter both names.");
  if (!isPilotDate(wedding.date)) problems.push("Enter a valid wedding date.");
  if (!wedding.city.trim()) problems.push("Enter the wedding city or area.");
  if (!wedding.events.length) problems.push("Add at least one ceremony.");
  for (const [index, event] of wedding.events.entries()) {
    if (
      !event.name.trim() ||
      !isPilotDate(event.date) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time) ||
      !event.venue.trim()
    ) {
      problems.push(
        "Complete the name, date, time and venue for ceremony " +
          (index + 1) +
          ".",
      );
    }
  }
  return problems;
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("The wedding file has an invalid format.");
  return value as Record<string, unknown>;
}

function text(source: Record<string, unknown>, key: string, limit: number) {
  const value = source[key];
  if (typeof value !== "string" || value.length > limit)
    throw new Error("The wedding file contains an invalid " + key + ".");
  return value.trim();
}

function list(source: Record<string, unknown>, key: string, limit: number) {
  const value = source[key];
  if (!Array.isArray(value) || value.length > limit)
    throw new Error("The wedding file contains an invalid " + key + " list.");
  return value.map(record);
}

export function readPilotExport(
  value: unknown,
  allowSample = false,
): PilotWedding {
  const data = record(value);
  if (data.version !== 1 || typeof data.sample !== "boolean")
    throw new Error("Choose a WeddingWells pilot draft export.");
  if (data.sample && !allowSample)
    throw new Error(
      "This is an example wedding. Start a client draft before building a release.",
    );

  const events = list(data, "events", 12).map((event) => ({
    id: text(event, "id", 80),
    name: text(event, "name", 120),
    date: text(event, "date", 10),
    time: text(event, "time", 5),
    venue: text(event, "venue", 160),
    dress: text(event, "dress", 120),
    detail: text(event, "detail", 900),
  }));
  const photos = list(data, "photos", maxPilotPhotos).map((photo) => {
    const src = text(photo, "src", 3_000_000);
    const embedded =
      src.startsWith(pilotPhotoPrefix) &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(src.slice(pilotPhotoPrefix.length));
    const builtIn =
      data.sample &&
      [
        "/assets/minimal.webp",
        "/assets/floral.webp",
        "/assets/details.webp",
      ].includes(src);
    if (!embedded && !builtIn)
      throw new Error(
        "Export the wedding again with its photographs included.",
      );
    return { id: text(photo, "id", 80), name: text(photo, "name", 140), src };
  });
  if (
    new Set(events.map((event) => event.id)).size !== events.length ||
    new Set(photos.map((photo) => photo.id)).size !== photos.length
  )
    throw new Error(
      "The wedding file contains duplicate ceremony or photo IDs.",
    );

  return {
    version: 1,
    sample: data.sample,
    firstName: text(data, "firstName", 80),
    secondName: text(data, "secondName", 80),
    date: text(data, "date", 10),
    city: text(data, "city", 120),
    message: text(data, "message", 900),
    events,
    photos,
  };
}
