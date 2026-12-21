import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_HOST, SITE_URL } from "@/lib/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host");

  // selain domain utama (www, localhost, subdomain tes) jangan di-index
  if (host !== SITE_HOST) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/checkout"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
