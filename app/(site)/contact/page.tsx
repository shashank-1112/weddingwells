import { ContactForm } from "@/components/local-pages";
import { PageIntro } from "@/components/marketing";
export const metadata = { title: "Contact us" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  return (
    <>
      <PageIntro
        label="Contact WeddingWells"
        title="Let’s talk weddings."
        text="Ask about a package, an existing invitation or a website designed just for you."
      />
      <section className="section">
        <div className="wrap content-narrow">
          <ContactForm topic={topic} />
        </div>
      </section>
    </>
  );
}
