import { PageIntro } from "@/components/marketing";
export const metadata = { title: "Draft terms" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="Draft policy"
        title="Terms of use"
        text="Draft placeholder for the WeddingWells prototype."
      />
      <section className="section">
        <article className="wrap content-narrow policy-copy">
          <h2>Using the prototype</h2>
          <p>
            WeddingWells lets you try the wedding website builder with fictional
            or sample information. Orders and publication are simulated. Links
            to a locally published invitation resolve in the browser where it
            was created.
          </p>
          <h2>Your content</h2>
          <p>
            Use photos, music and text you have permission to share. Content
            added in this prototype is stored on the device used to add it.
          </p>
        </article>
      </section>
    </>
  );
}
