import { getPublishedPortfolio } from "@/lib/portfolio-data";
import { PortfolioShell } from "@/components/portfolio/portfolio-shell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const portfolio = await getPublishedPortfolio();
  return <PortfolioShell data={portfolio} />;
}
