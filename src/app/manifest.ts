import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";

export const dynamic = "force-static";

/** Name and icons for browsers and home screens. The icons are drawn by promo/favicons.py from icon.svg. */
export default function manifest(): MetadataRoute.Manifest {
  const { profile } = getPortfolio();
  return {
    name: profile.name,
    short_name: profile.nickname,
    description: profile.title,
    start_url: "/",
    display: "browser",
    background_color: "#f3ede1",
    theme_color: "#f3ede1",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/icon1.png", type: "image/png", sizes: "192x192" },
      { src: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
  };
}
