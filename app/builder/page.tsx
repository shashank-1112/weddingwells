import { Builder } from "@/components/builder";
export const metadata = { title: "Wedding website studio" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    theme?: string;
    plan?: string;
    step?: string;
    sample?: string;
  }>;
}) {
  const { theme, plan, step, sample } = await searchParams;
  return (
    <Builder
      themeId={theme}
      planId={plan}
      initialStep={step}
      startFromSample={sample === "1"}
    />
  );
}
