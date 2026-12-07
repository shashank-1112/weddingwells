import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqList, PageIntro } from "@/components/marketing";
export const metadata = { title: "FAQs" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="Frequently asked questions"
        title="How can we help?"
        text="Answers about designing, publishing and sharing your WeddingWells wedding website."
      />
      <section className="section">
        <div className="wrap content-narrow">
          <FaqList />
          <div className="center-link">
            <Link className="text-link" href="/contact">
              Ask us something else <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
