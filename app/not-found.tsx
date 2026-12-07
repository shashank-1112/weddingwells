import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/ui";
export default function NotFound() {
  return (
    <main id="main" className="route-message">
      <Brand />
      <h1>We couldn’t find that page.</h1>
      <p>
        Explore the theme collection or return to the WeddingWells home page.
      </p>
      <div className="button-row">
        <Link className="btn primary" href="/">
          Go home <ArrowRight size={17} />
        </Link>
        <Link className="btn outline" href="/themes">
          Explore themes
        </Link>
      </div>
    </main>
  );
}
