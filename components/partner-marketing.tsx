import Link from "next/link";
import { ArrowRight, Camera, Film, Send, Wallet } from "lucide-react";
import { currency, commissionRate, plans } from "@/lib/plans";
import { Kicker, Photo } from "./ui";
export function PartnerPricing({ compact = false }: { compact?: boolean }) {
  return (
    <div className="form-stack">
      <div>
        <h2>Partner pricing preview</h2>
        <p>
          25% illustrative commission on each published package. Payout figures
          and history are simulated.
        </p>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Experience</th>
              <th>Couple price</th>
              <th>Partner earnings</th>
            </tr>
          </thead>
          <tbody>
            {plans
              .filter((plan) => plan.id !== "bespoke")
              .map((plan) => (
                <tr key={plan.id}>
                  <th scope="row">{plan.name}</th>
                  <td>{currency(plan.price)}</td>
                  <td>{currency(Math.round(plan.price * commissionRate))}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {compact && (
        <Link className="text-link" href="/partners">
          Explore the partner programme <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function PartnerLanding() {
  return (
    <>
      <section className="partner-hero">
        <div className="wrap partner-hero-grid">
          <div className="section-head">
            <Kicker>WeddingWells for Partners</Kicker>
            <h1>
              Your work.
              <br />
              <em>Their wedding world.</em>
            </h1>
            <p>
              Turn a pre-wedding shoot into a personalised experience your
              clients can share, review and keep.
            </p>
            <div className="button-row">
              <Link className="btn primary" href="/partners/dashboard">
                Open the partner studio <ArrowRight size={17} />
              </Link>
              <Link className="btn outline" href="/demo/cinematic-luxury">
                View a client-ready demo <Film size={17} />
              </Link>
            </div>
          </div>
          <div className="partner-hero-image">
            <Photo
              alt="Couple photographed outdoors by the water"
              src="/assets/cinematic.webp"
              priority
            />
            <div>
              <span className="eyebrow">Portfolio to publication</span>
              <h2>From the shoot to the story.</h2>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <Kicker>For wedding professionals</Kicker>
            <h2>A studio workflow for every client.</h2>
            <p>
              For photographers, cinematographers, planners, card shops and
              event teams.
            </p>
          </div>
          <div className="partner-benefits">
            {[
              [
                Camera,
                "Start from the shoot",
                "Upload a client’s photographs and choose a cinematic, editorial or regional direction.",
              ],
              [
                Send,
                "Review in one place",
                "Share the live preview, collect approval and make revisions from the client record.",
              ],
              [
                Wallet,
                "See what you earn",
                "Preview commission, referrals, orders and simulated payouts.",
              ],
            ].map(([Icon, title, description]) => {
              const Symbol = Icon as typeof Camera;
              return (
                <article className="workflow-card" key={String(title)}>
                  <Symbol size={24} />
                  <h3>{String(title)}</h3>
                  <p>{String(description)}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section partner-price">
        <div className="wrap">
          <PartnerPricing />
          <div className="button-row">
            <Link
              className="btn primary"
              href="/partners/dashboard?tab=clients"
            >
              Create a client experience <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
