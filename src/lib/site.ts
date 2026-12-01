import { allPosts } from "content-collections";
import { DATA } from "@/data/resume";

export type SitePage = {
  path: string;
  url: string;
  title: string;
  description: string;
  lastModified?: string;
  changeFrequency: "monthly" | "weekly";
  priority: number;
};

export function getPostSlug(post: (typeof allPosts)[number]) {
  return post._meta.path.replace(/\.mdx$/, "");
}

export function getSortedPosts() {
  return [...allPosts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

// Single source of truth for sitemap.xml, llms.txt and llms-full.txt.
export function getSitePages(): SitePage[] {
  const posts = getSortedPosts().map((post) => {
    const slug = getPostSlug(post);
    return {
      path: `/blog/${slug}`,
      url: `${DATA.url}/blog/${slug}`,
      title: post.title,
      description: post.summary,
      lastModified: post.updatedAt ?? post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    };
  });

  return [
    {
      path: "/",
      url: DATA.url,
      title: `${DATA.name} — Software Developer`,
      description: DATA.description,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      path: "/blog",
      url: `${DATA.url}/blog`,
      title: "Blog",
      description:
        "Notes on building web and mobile apps with React, Next.js and React Native.",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...posts,
  ];
}
