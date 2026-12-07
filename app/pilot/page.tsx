import type { Metadata } from "next";
import { PilotEditor } from "@/components/pilot/editor";
import { readPilotExport } from "@/lib/pilot";
import example from "@/pilot/example.json";
import "./pilot.css";

export const metadata: Metadata = {
  title: "Wedding pilot editor",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PilotEditor example={readPilotExport(example, true)} />;
}
