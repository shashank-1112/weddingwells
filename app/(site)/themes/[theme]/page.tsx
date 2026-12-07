import { notFound } from "next/navigation";
import { ThemeDetail } from "@/components/theme-gallery";
import { themes } from "@/lib/themes";
type Props = { params: Promise<{ theme: string }> };
export function generateStaticParams() {
  return themes.map(({ id }) => ({ theme: id }));
}
export async function generateMetadata({ params }: Props) {
  const { theme } = await params;
  return {
    title: themes.find((item) => item.id === theme)?.name ?? "Wedding theme",
  };
}
export default async function Page({ params }: Props) {
  const { theme } = await params;
  const item = themes.find((item) => item.id === theme);
  if (!item) notFound();
  return <ThemeDetail theme={item} />;
}
