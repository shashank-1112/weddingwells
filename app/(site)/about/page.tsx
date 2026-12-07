import { FinalCta, PageIntro } from "@/components/marketing";
import { Kicker, Photo } from "@/components/ui";
export const metadata = { title: "About us" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="About WeddingWells"
        title="An invitation with a story."
        text="We created WeddingWells to give couples a place for everything they want to share about their wedding."
      />
      <section className="section">
        <div className="wrap compare-layout">
          <div className="compare-image">
            <Photo
              src="/assets/petals.webp"
              alt="White flowers in a wedding table arrangement"
            />
          </div>
          <div className="compare-copy">
            <Kicker>Our approach</Kicker>
            <h2>Made for your people.</h2>
            <p>
              From a grand sangeet to a quiet garden ceremony, a wedding brings
              together people who know different pieces of your story. We design
              invitations that help them discover those pieces while finding the
              practical details they’ll need on the day.
            </p>
            <p>
              Our collection draws from wedding traditions, wedding stationery
              and editorial photography. Each design gives your words,
              photographs and memories space of their own.
            </p>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
