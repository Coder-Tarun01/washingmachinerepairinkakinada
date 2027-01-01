import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getAllPosts } from "@/lib/blog";

const STATIC_PAGES_UPDATED = new Date("2027-01-01T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const blogPosts = getAllPosts();
  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => {
    const postDate = new Date(`${post.updatedAt || post.date}T00:00:00.000Z`);
    return {
      url: `${SITE_CONFIG.domain}/blog/${post.slug}`,
      lastModified: Number.isNaN(postDate.getTime()) ? STATIC_PAGES_UPDATED : postDate,
      changeFrequency: "monthly",
      priority: 0.7,
    };
  });

  const latestBlogDate = blogEntries.reduce<Date>(
    (latest, entry) =>
      entry.lastModified instanceof Date && entry.lastModified > latest
        ? entry.lastModified
        : latest,
    STATIC_PAGES_UPDATED
  );

  return [
    {
      url: SITE_CONFIG.domain,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_CONFIG.domain}/top-load-washing-machine-repair-kakinada`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.domain}/front-load-washing-machine-repair-kakinada`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.domain}/semi-automatic-washing-machine-repair-kakinada`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.domain}/washer-dryer-combo-repair-kakinada`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.domain}/washing-machine-installation-kakinada`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_CONFIG.domain}/blog`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...blogEntries,
    {
      url: `${SITE_CONFIG.domain}/contact`,
      lastModified: STATIC_PAGES_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
