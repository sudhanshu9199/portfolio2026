import { siteConfig } from "@/data/seoData";

export default function sitemap() {
  // All portfolio sections are anchors on the same canonical page.
  return [{ url: siteConfig.url }];
}
