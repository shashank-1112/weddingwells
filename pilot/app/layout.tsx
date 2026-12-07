import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@/app/pilot/pilot.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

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
      </body>
    </html>
  );
}
