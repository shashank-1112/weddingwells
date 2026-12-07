import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeHero } from "@/components/home-hero";
import {
  CompareCards,
  FaqList,
  FeatureStrip,
  FinalCta,
  HowSteps,
  PlanCards,
  Testimonials,
} from "@/components/marketing";
import { Kicker, ThemeCard } from "@/components/ui";
import { featured } from "@/lib/themes";

export default function Home() {
  return (
    <>
      <HomeHero />
      <FeatureStrip />
      <section className="section home-themes" id="featured">
        <div className="wrap">
          <div className="section-head split-head">
            <div>
              <Kicker>Signature wedding experiences</Kicker>
              <h2>
                Tell it <em>your way.</em>
              </h2>
              <p>
                Explore the film, the family celebration and the wedding issue.
              </p>
            </div>
            <Link className="text-link" href="/themes">
              View all experiences <ArrowRight size={18} />
            </Link>
          </div>
          <div className="theme-grid">
            {featured.map((theme) => (
              <ThemeCard theme={theme} key={theme.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="section home-steps">
        <div className="wrap">
          <div className="section-head centered">
            <Kicker>How it works</Kicker>
            <h2>
              From first draft <em>to first guest.</em>
            </h2>
          </div>
          <HowSteps />
          <div className="center-link">
            <Link className="text-link" href="/how-it-works">
              See how WeddingWells works <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section platform-stories">
        <div className="wrap platform-grid">
          <div className="section-head">
            <Kicker>One link, every chapter</Kicker>
            <h2>
              A home for <em>the whole story.</em>
            </h2>
            <p>
              Start with a save-the-date, guide guests on the day, then bring
              everyone’s memories together. Your address stays the same.
            </p>
            <Link className="btn primary" href="/story-director">
              Try the AI Wedding Story Director <ArrowRight size={17} />
            </Link>
          </div>
          <div>
            <ul className="platform-chapters">
              {[
                "Engagement",
                "Invitation",
                "Wedding Day",
                "Memory",
                "Anniversary",
              ].map((stage, i) => (
                <li key={stage}>
                  <span>0{i + 1}</span>
                  {stage}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <CompareCards />
      <section className="section home-pricing">
        <div className="wrap">
          <div className="section-head centered">
            <Kicker>Wedding website packages</Kicker>
            <h2>
              Choose what <em>fits your day.</em>
            </h2>
          </div>
          <PlanCards compact />
          <div className="center-link">
            <Link className="text-link" href="/pricing">
              Compare all features <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <Testimonials />
      <section className="section home-faq">
        <div className="wrap faq-layout">
          <div className="section-head">
            <Kicker>Common questions</Kicker>
            <h2>
              A few things <em>to know.</em>
            </h2>
            <Link className="text-link" href="/faqs">
              View all FAQs <ArrowRight size={17} />
            </Link>
          </div>
          <FaqList limit={5} />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
