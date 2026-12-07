import { ClientReview } from "@/components/partners";
export const metadata = { title: "Client wedding review" };
export default async function Page({
  params,
}: {
  params: Promise<{ client: string }>;
}) {
  const { client } = await params;
  return <ClientReview clientId={client} />;
}
