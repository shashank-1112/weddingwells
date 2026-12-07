import { readFile } from "node:fs/promises";
import type { Metadata } from "next";
import { PilotInvitation } from "@/components/pilot/invitation";
import type { PilotWedding } from "@/lib/pilot";

async function readRelease(): Promise<PilotWedding> {
  const release = process.env.WEDDINGWELLS_PILOT_RELEASE;
  if (!release)
    throw new Error("Build this invitation using npm run pilot:build.");
  return JSON.parse(await readFile(release, "utf8"));
}

export async function generateMetadata(): Promise<Metadata> {
  const wedding = await readRelease();
  const names = wedding.firstName + " & " + wedding.secondName;
  const title =
    names +
    (wedding.sample ? " | Sample wedding invitation" : " | Wedding invitation");
  const description = [wedding.message, wedding.city]
    .filter(Boolean)
    .join(" ")
    .slice(0, 150);
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export default async function GuestPage() {
  return (
    <main id="main">
      <PilotInvitation wedding={await readRelease()} />
    </main>
  );
}
