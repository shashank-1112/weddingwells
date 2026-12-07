import {
  CompareCards,
  FinalCta,
  HowSteps,
  PageIntro,
} from "@/components/marketing";
export const metadata = { title: "How it works" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="From idea to invitation"
        title="How WeddingWells works."
        text="Choose a design, make it personal and share a single invitation with your guests."
      />
      <section className="section">
        <div className="wrap">
          <HowSteps />
        </div>
      </section>
      <CompareCards />
      <FinalCta />
    </>
  );
}
