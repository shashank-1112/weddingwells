import { PageIntro } from "@/components/marketing";
import { ThemeGallery } from "@/components/theme-gallery";
export const metadata = { title: "Wedding experiences" };
export default function Page() {
  return (
    <>
      <PageIntro
        label="The WeddingWells collection"
        title="Find your wedding style."
        text="Explore cinematic, editorial and regional wedding experiences, each with its own way of telling your story."
      />
      <ThemeGallery />
    </>
  );
}
