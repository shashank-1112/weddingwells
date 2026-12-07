"use client";

import { mediaBlob } from "./media";
import { getTheme, themes } from "./themes";
import { suggestedEvents } from "./regions";
import { coupleNames, type Media, type Story, type Wedding } from "./wedding";
import type { Language } from "./experience";

export type Brief = {
  meeting: string;
  proposal: string;
  aesthetic: string;
  colour: string;
  traditions: string;
  venue: string;
  style: string;
  languages: Language[];
};
export type ImageReport = {
  id: string;
  name: string;
  width: number;
  height: number;
  brightness: number;
  colour: string;
  signature: string;
  duplicate: boolean;
  issue?: string;
};
export const briefDefaults: Brief = {
  meeting: "",
  proposal: "",
  aesthetic: "",
  colour: "#8b526b",
  traditions: "",
  venue: "",
  style: "Cinematic",
  languages: ["en"],
};
export const styles = [
  "Cinematic",
  "Editorial",
  "Heritage",
  "Journal",
  "Minimalist",
  "Destination",
];
const baseStyles = [
  "cinematic-luxury",
  "wedding-editorial",
  "royal-indian",
  "vintage-scrapbook",
  "modern-minimalist",
  "destination-wedding",
];
export const analysisSteps = [
  "Photograph analysis",
  "Image quality assessment",
  "Duplicate photo identification",
  "Colour palette extraction",
  "Story generation",
  "Experience recommendation",
  "Layout selection",
  "Personalised preview",
];

export async function inspectPhotos(media: Media[]): Promise<ImageReport[]> {
  const fingerprints = new Set<string>();
  const reports: ImageReport[] = [];
  for (const item of media
    .filter((item) => item.type === "image")
    .slice(0, 30)) {
    try {
      const blob = await mediaBlob(item.src);
      const bytes = await blob.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const signature = Array.from(new Uint8Array(digest))
        .map((value) => value.toString(16).padStart(2, "0"))
        .join("");
      const bitmap = await createImageBitmap(blob);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 24;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) {
        bitmap.close();
        throw new Error("Canvas unavailable");
      }
      context.drawImage(bitmap, 0, 0, 24, 24);
      const data = context.getImageData(0, 0, 24, 24).data;
      const colors = new Map<string, number>();
      let luminance = 0;
      for (let index = 0; index < data.length; index += 4) {
        const [red, green, blue] = [
          data[index],
          data[index + 1],
          data[index + 2],
        ];
        luminance += red * 0.213 + green * 0.715 + blue * 0.072;
        const key =
          "#" +
          [red, green, blue]
            .map((value) =>
              Math.min(255, Math.round(value / 32) * 32)
                .toString(16)
                .padStart(2, "0"),
            )
            .join("");
        colors.set(key, (colors.get(key) ?? 0) + 1);
      }
      const color =
        [...colors.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "#a47c72";
      const duplicate = fingerprints.has(signature);
      fingerprints.add(signature);
      reports.push({
        id: item.id,
        name: item.name,
        width: bitmap.width,
        height: bitmap.height,
        brightness: Math.round(luminance / 576),
        signature,
        colour: color,
        duplicate,
      });
      bitmap.close();
    } catch {
      reports.push({
        id: item.id,
        name: item.name,
        width: 0,
        height: 0,
        brightness: 0,
        signature: "",
        colour: "#a47c72",
        duplicate: false,
        issue: "Image could not be inspected",
      });
    }
  }
  return reports;
}
export function recommend(brief: Brief, variation: number) {
  const regional = themes.find(
    (theme) =>
      theme.region &&
      brief.traditions.toLowerCase().includes(theme.region.toLowerCase()),
  );
  const selected = baseStyles[styles.indexOf(brief.style)] ?? baseStyles[0];
  const aesthetic = brief.aesthetic.toLowerCase();
  const match = aesthetic.includes("minimal")
    ? "modern-minimalist"
    : aesthetic.includes("magazine")
      ? "wedding-editorial"
      : aesthetic.includes("journal")
        ? "vintage-scrapbook"
        : aesthetic.includes("travel")
          ? "destination-wedding"
          : selected;
  const choices = Array.from(
    new Set([
      ...(regional ? [regional.id] : []),
      match,
      selected,
      "wedding-editorial",
      "cinematic-luxury",
      "royal-indian",
      "vintage-scrapbook",
    ]),
  ).slice(0, 3);
  return [
    ...choices.slice(variation % choices.length),
    ...choices.slice(0, variation % choices.length),
  ];
}
export function buildDirection(
  input: Wedding,
  brief: Brief,
  reports: ImageReport[],
  variation: number,
  themeId?: string,
) {
  const theme = getTheme(themeId ?? recommend(brief, variation)[0]);
  const quality = (row: ImageReport) =>
    row.width * row.height - Math.abs(row.brightness - 130) * 2500;
  const ranked = reports
    .filter((row) => !row.duplicate && !row.issue)
    .sort((a, b) => quality(b) - quality(a));
  const cover =
    ranked[variation % Math.max(ranked.length, 1)]?.id ??
    input.media.find((item) => item.type === "image")?.id;
  const palette = Array.from(
    new Set([
      brief.colour,
      ...ranked.map((row) => row.colour),
      theme.bg,
      theme.shade,
    ]),
  ).slice(0, 5);
  const titles = [
    ["The day we met", "The question that changed everything"],
    ["Before the wedding", "The easiest yes"],
    ["Where it began", "The promise"],
  ];
  const labels = titles[variation % titles.length];
  const story: Story[] = [
    {
      id: "meeting",
      title: labels[0],
      date: "The beginning",
      text: brief.meeting.trim(),
    },
    ...input.story.filter(
      (chapter) => chapter.title.trim() && chapter.text.trim(),
    ),
    {
      id: "proposal",
      title: labels[1],
      date: "The proposal",
      text: brief.proposal.trim(),
    },
  ];
  const sequence = [
    ...ranked.map((row) => input.media.find((item) => item.id === row.id)!),
    ...input.media.filter((item) => !ranked.some((row) => row.id === item.id)),
  ];
  const themesCaptions =
    brief.style === "Editorial"
      ? [
          "The opening portrait",
          "A detail worth saving",
          "From the wedding issue",
        ]
      : [
          "The beginning of our next chapter",
          "A quiet moment together",
          "A frame we’ll remember",
        ];
  const captions = Object.fromEntries(
    sequence
      .filter((item) => item.type === "image")
      .map((item, index) => [
        item.id,
        themesCaptions[index % themesCaptions.length],
      ]),
  );
  const events = input.events.length
    ? input.events
    : suggestedEvents(theme.id, input.date, brief.venue || input.city);
  return {
    ...input,
    theme: theme.id,
    story,
    events,
    media: sequence,
    message:
      input.message ||
      "Join " +
        coupleNames(input) +
        " as we celebrate our wedding" +
        (brief.venue
          ? " at " + brief.venue
          : input.city
            ? " in " + input.city
            : "") +
        ". " +
        (brief.traditions
          ? "We look forward to sharing the traditions that make this day ours."
          : "We look forward to celebrating together."),
    font:
      theme.motif === "editorial"
        ? ("serif" as const)
        : theme.motif === "lines"
          ? ("modern" as const)
          : ("theme" as const),
    accent: brief.colour,
    design: {
      ...input.design,
      cover,
      palette,
      captions,
      languages: brief.languages,
      primary: brief.languages[0],
      order: theme.order,
      layout: theme.gallery ?? ("grid" as const),
      motion: theme.entrance,
    },
  };
}
