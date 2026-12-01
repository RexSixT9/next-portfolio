import { MetadataRoute } from "next";
import { getSitePages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitePages().map((page) => ({
    url: page.url,
    ...(page.lastModified && { lastModified: new Date(page.lastModified) }),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
