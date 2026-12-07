import { PartnerPricing } from "@/components/partner-marketing";
import { PageIntro, PlanCards, PriceComparison } from "@/components/marketing";
export const metadata = { title: "Packages and pricing" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="Packages & pricing"
        title="A package for your celebration."
        text="Choose the features you’ll use, from a simple invitation to an individually designed wedding website."
      />
      <section className="section pricing-content">
        <div className="wrap">
          <PlanCards />
          <div className="section-head comparison-heading">
            <h2>Compare every feature.</h2>
          </div>
          <PriceComparison />
          <section className="section pricing-partners">
            <PartnerPricing compact />
          </section>
        </div>
      </section>
    </>
  );
}
