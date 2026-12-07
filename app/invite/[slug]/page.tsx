import { GuestInvitationRoute } from "@/components/guest-routes";
export const metadata = { title: "Wedding experience" };
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ guest?: string; mode?: string }>;
}) {
  const [{ slug }, { guest, mode }] = await Promise.all([params, searchParams]);
  return (
    <main id="main">
      <GuestInvitationRoute slug={slug} token={guest} mode={mode} />
    </main>
  );
}
