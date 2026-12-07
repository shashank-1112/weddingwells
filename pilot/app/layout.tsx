import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@/app/pilot/pilot.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

//COMMENT:: This layout is used for the guest invitation page. It wraps the content in a basic HTML structure and includes a skip link for accessibility.
export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="pilot-guest-root">
        <a className="pilot-skip" href="#main">
          Skip to the invitation
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
