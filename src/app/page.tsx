import type { Metadata } from "next";
import { getPortfolio } from "@/content/load";
import { jsonLdScript } from "@/content/seo";
import { SumiHome } from "@/sumi/SumiHome";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const portfolio = getPortfolio();
  return (
    <>
      {/* Who this site is about, for search engines: built from portfolio.md (src/content/seo.ts). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(portfolio) }} />
      <SumiHome portfolio={portfolio} />
    </>
  );
}
