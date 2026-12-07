import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Globe,
  HeartHandshake,
  Images,
  Link2,
  MailOpen,
  MessagesSquare,
  Palette,
  Smartphone,
} from "lucide-react";
import { addOns, comparison, currency, plans } from "@/lib/plans";
import { Flourish, Kicker, Photo, Reveal } from "@/components/ui";

export const faqs = [
  [
    "How does a WeddingWells wedding website work?",
    "Choose a theme, add your wedding details and preview the invitation. After publishing, you can open it from your personalised link or QR code.",
  ],
  [
    "Will it work on WhatsApp and on mobile?",
    "Yes. Guests can open the invitation link directly from WhatsApp in their mobile browser. The invitation adapts to mobile, tablet and desktop screens.",
  ],
  [
    "Can I use my own photographs and video?",
    "Yes. Add photos and a video in the builder and check the result in your live preview. In this prototype, uploaded media stays in your browser.",
  ],
  [
    "Can I change my theme after adding our details?",
    "Yes. Your wedding details, events and media stay in your draft when you switch themes.",
  ],
  [
    "How do RSVPs and wedding wishes work?",
    "Guests can select attendance and events or leave a message from the invitation. The prototype dashboard displays responses saved in the same browser.",
  ],
  [
    "How long will my website be available?",
    "The packages specify six months, one year or two years of hosting, with bespoke arrangements upon request. Publishing in this prototype saves a snapshot in your browser.",
  ],
  [
    "Can we try it before choosing a package?",
    "Yes. Explore any live demo or create and preview a draft before opening the simulated checkout.",
  ],
  [
    "Is any money collected at checkout?",
    "Checkout is a demonstration and never requests payment credentials. It publishes your draft locally when you confirm.",
  ],
];

export function FaqList({ limit = faqs.length }: { limit?: number }) {
  return (
    <div className="faq-list">
      {faqs.slice(0, limit).map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <span aria-hidden="true" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function PlanCards({ compact = false }: { compact?: boolean }) {
  return (
    <div className="plan-grid">
      {plans.map((plan) => (
        <article
          key={plan.id}
          className={
            "plan-card" + (plan.id === "signature" ? " plan-popular" : "")
          }
        >
          {plan.id === "signature" && (
            <span className="popularity">Most popular</span>
          )}
          <h3>{plan.name}</h3>
          <p>{plan.note}</p>
          <div className="plan-price">
            {plan.id === "bespoke" ? "By enquiry" : currency(plan.price)}
          </div>
          <Link
            href={
              plan.id === "bespoke"
                ? "/contact?topic=Bespoke"
                : "/builder?plan=" + plan.id
            }
            className={
              "btn " + (plan.id === "signature" ? "primary" : "outline")
            }
          >
            {plan.id === "bespoke" ? "Talk to our team" : "Choose " + plan.name}
            <ArrowRight size={16} />
          </Link>
          <ul>
            {plan.features.slice(0, compact ? 4 : undefined).map((feature) => (
              <li key={feature}>
                <Check size={16} />
                {feature}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function PriceComparison() {
  return (
    <>
      <div className="table-scroll">
        <table className="data-table comparison-table">
          <caption className="sr-only">
            Wedding website package comparison
          </caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {plans.map((plan) => (
                <th scope="col" key={plan.id}>
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, ...values]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {values.map((value, index) => (
                  <td key={plans[index].id}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="section-head add-on-heading">
        <Kicker>Optional add-ons</Kicker>
        <h2>Make it yours.</h2>
      </div>
      <div className="add-on-grid">
        {addOns.map((addOn) => (
          <article className="plain-card" key={addOn.id}>
            <h3>{addOn.name}</h3>
            <p>{addOn.detail}</p>
            <strong>{currency(addOn.price)}</strong>
          </article>
        ))}
      </div>
    </>
  );
}

export const steps = [
  {
    icon: Palette,
    title: "Find your style",
    text: "Choose a theme that feels like your celebration. See it as your guests will on a phone or desktop.",
  },
  {
    icon: Images,
    title: "Make it personal",
    text: "Add your story, photos, family details and event schedule. See every edit in your live preview.",
  },
  {
    icon: Link2,
    title: "Share the invitation",
    text: "Publish your wedding website and send the link or QR code. Keep RSVPs and wishes together.",
  },
];
const features = [
  {
    icon: Smartphone,
    title: "Beautiful on every screen",
    text: "Designed for the first moment your guests open your link.",
  },
  {
    icon: CalendarDays,
    title: "Every celebration in one place",
    text: "Share timings, dress codes and directions for all your events.",
  },
  {
    icon: MessagesSquare,
    title: "RSVPs made simple",
    text: "Give guests an easy way to respond and leave their wishes.",
  },
  {
    icon: HeartHandshake,
    title: "A keepsake after the day",
    text: "Revisit the photos, messages and moments worth remembering.",
  },
];
export function HowSteps() {
  return (
    <div className="steps-grid">
      {steps.map(({ icon: Icon, title, text }, i) => (
        <Reveal className="how-step" key={title}>
          <div className="step-top">
            <Icon size={25} strokeWidth={1.3} />
            <span>0{i + 1}</span>
          </div>
          <h3>{title}</h3>
          <p>{text}</p>
        </Reveal>
      ))}
    </div>
  );
}
export function FeatureStrip() {
  return (
    <section className="feature-strip" aria-label="WeddingWells features">
      <div className="wrap feature-grid">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <Icon size={24} strokeWidth={1.4} />
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function CompareCards() {
  return (
    <section className="section compare-section">
      <div className="wrap compare-layout">
        <div className="compare-image">
          <Photo
            alt="Wedding stationery, cutlery and greenery laid out for a celebration"
            src="/assets/details.webp"
          />
        </div>
        <div className="compare-copy">
          <Kicker>A more personal experience</Kicker>
          <h2>
            More room for <em>your story.</em>
          </h2>
          <p>
            Your guests get the details they need and a little of what makes the
            day yours.
          </p>
          <div className="compare-table platform-comparison">
            <div>
              <strong>
                <MailOpen size={18} /> Digital card
              </strong>
              <p>One invitation with the date, place and event details.</p>
            </div>
            <div>
              <strong>
                <Globe size={18} /> Wedding website
              </strong>
              <p>A central place for directions, photographs and replies.</p>
            </div>
            <div>
              <strong>
                <HeartHandshake size={18} /> WeddingWells
              </strong>
              <p>
                An evolving story with films, family voices, personal invites
                and an anniversary album at the same link.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Testimonials() {
  return (
    <section className="section testimonial-section">
      <div className="wrap">
        <div className="section-head centered">
          <Flourish size={16} />
          <h2>From the couple’s side.</h2>
          <p>Illustrative testimonials</p>
        </div>
        <div className="quote-grid">
          <figure>
            <blockquote>
              “Our families finally had all five event locations in one place.
              The invitation felt like something we’d want to keep.”
            </blockquote>
            <figcaption>Meera &amp; Vikram · Jaipur</figcaption>
          </figure>
          <figure>
            <blockquote>
              “We sent one link to everyone. Seeing our photos and the little
              details of our story together made it feel like us.”
            </blockquote>
            <figcaption>Riya &amp; Nikhil · Mumbai</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
export function FinalCta() {
  return (
    <section className="final-cta">
      <div className="wrap">
        <Flourish size={15} />
        <h2>It starts with your story.</h2>
        <Link href="/builder" className="btn hero-primary">
          Create your wedding website <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
export function PageIntro({
  label,
  title,
  text,
}: {
  label: string;
  title: string;
  text: string;
}) {
  return (
    <section className="page-intro">
      <div className="wrap">
        <Kicker>{label}</Kicker>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}
