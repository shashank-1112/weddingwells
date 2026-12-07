import { PageIntro } from "@/components/marketing";
export const metadata = { title: "Draft privacy policy" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="Draft policy"
        title="Privacy policy"
        text="Draft placeholder for the WeddingWells prototype."
      />
      <section className="section">
        <article className="wrap content-narrow policy-copy">
          <h2>What this demo stores</h2>
          <p>
            Wedding details, uploaded media, guest responses and demo account
            details are stored in your browser. Clearing site data removes the
            information saved on that device.
          </p>
          <h2>External links</h2>
          <p>
            Map links and WhatsApp sharing open their respective services. Their
            privacy policies apply when you use them.
          </p>
        </article>
      </section>
    </>
  );
}
