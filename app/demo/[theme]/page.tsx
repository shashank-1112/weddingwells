import { notFound } from "next/navigation";
import { SampleInvitation } from "@/components/invitation";
import { themes } from "@/lib/themes";
type Props = { params: Promise<{ theme: string }> };
export function generateStaticParams() {
  return themes.map(({ id }) => ({ theme: id }));
}
export async function generateMetadata({ params }: Props) {
  const { theme } = await params;
  return {
    title:
      (themes.find((item) => item.id === theme)?.name ?? "Wedding") +
      " invitation demo",
  };
}
export default async function Page({ params }: Props) {
  const { theme } = await params;
  if (!themes.some((item) => item.id === theme)) notFound();
  return (
    <main id="main">
      <SampleInvitation theme={theme} back={"/themes/" + theme} />
    </main>
  );
}
