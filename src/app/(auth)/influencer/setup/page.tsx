import type { Metadata } from "next";
import InfluencerPasswordSetupForm from "./PasswordSetupForm";

export const metadata: Metadata = {
  title: "Set up influencer account | Fashionora",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function InfluencerSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <InfluencerPasswordSetupForm token={token || ""} />;
}
