import { Checkout } from "@/components/local-pages";
export const metadata = { title: "Checkout" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; upgrade?: string }>;
}) {
  const { plan, upgrade } = await searchParams;
  return <Checkout planId={plan} upgrade={upgrade === "1"} />;
}
