import { Dashboard } from "@/components/dashboard";
export const metadata = { title: "Couple dashboard" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return <Dashboard selected={tab} />;
}
