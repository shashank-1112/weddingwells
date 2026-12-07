import { StoryDirector } from "@/components/story-director";
export const metadata = { title: "AI Wedding Story Director" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const { client } = await searchParams;
  return <StoryDirector clientId={client} />;
}
