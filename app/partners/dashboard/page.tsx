import { PartnerDashboard } from "@/components/partners";
export const metadata = { title: "Partner studio" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; client?: string }>;
}) {
  const { tab, client } = await searchParams;
  return <PartnerDashboard initialTab={tab} initialClient={client} />;
}
