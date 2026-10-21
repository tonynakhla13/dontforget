import type { Metadata } from "next";
import { getPosts } from "@/lib/public-content";
import BlogFocused from "@/components/focused/BlogFocused";

export const metadata: Metadata = {
  title: "Blog — NOX Studio",
  description: "Insights on branding, web performance, design systems, SEO, and conversion from the NOX Studio team.",
};

export const dynamic = "force-dynamic";

export default async function FocusedBlogPage() {
  const posts = await getPosts("en");
  const previews = posts.map(post => ({
    id: post.id,
    slug: post.slug,
    title: post.title,
    tags: [...post.tags],
    coverImage: post.coverImage,
    excerpt: post.excerpt,
  }));
  return <BlogFocused posts={previews} />;
}
