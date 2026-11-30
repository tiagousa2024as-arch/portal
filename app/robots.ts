import type { MetadataRoute } from "next";

const SITE = process.env.SITE_URL || "https://primeirageracao.com.br";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/api/", "/login", "/design"] }], sitemap: SITE + "/sitemap.xml" };
}
