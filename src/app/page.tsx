import { getHomePageData } from "@/lib/home-data";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { visas, faqs, fromDatabase } = await getHomePageData();
  return <HomeClient visas={visas} faqs={faqs} fromDatabase={fromDatabase} />;
}
