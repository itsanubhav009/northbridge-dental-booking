import type { MetadataRoute } from "next"

/**
 * Crawling is allowed so search engines can read the noindex tag on every page.
 * The site is a sample business and must never appear in search results.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }] }
}
