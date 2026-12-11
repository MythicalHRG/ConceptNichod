import { getPublicDonationPageData } from "@/app/actions/donation";
import DonateClient from "./donate-client";

export const revalidate = 60;

export default async function DonatePage() {
  const initialData = await getPublicDonationPageData();
  return <DonateClient initialData={initialData} />;
}
