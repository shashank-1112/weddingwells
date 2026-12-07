import { GuestContributionRoute } from "@/components/guest-routes";
export const metadata = { title: "Wedding photo collection" };
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ guest?: string }>;
}) {
  const [{ slug }, { guest }] = await Promise.all([params, searchParams]);
  return <GuestContributionRoute slug={slug} token={guest} kind="photos" />;
}
