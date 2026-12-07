import "@fontsource/noto-sans-bengali/bengali-400.css";
import "@fontsource/noto-sans-telugu/telugu-400.css";
import "@fontsource/noto-sans-tamil/tamil-400.css";
import "@fontsource/noto-sans-gurmukhi/gurmukhi-400.css";
import "@fontsource/noto-sans-gujarati/gujarati-400.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/libre-baskerville/400.css";
import "./globals.css";
import { MotionSettings } from "@/components/motion-settings";

export const metadata: Metadata = {
  title: {
    default: "WeddingWells | One link. A lifetime of memories.",
    template: "%s | WeddingWells",
  },
  description:
    "Create a personalised wedding experience for your love story, celebrations and memories.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionSettings>{children}</MotionSettings>
      </body>
    </html>
  );
}
