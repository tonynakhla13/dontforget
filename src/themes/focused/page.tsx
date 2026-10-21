import HomeFocused from "@/components/home/HomeFocused";
import { FOCUSED_HOME_PROJECTS } from "@/components/home/focusedHomeProjects";
import SmoothScroll from "@/components/SmoothScroll";
import { getClients, getPosts, getProjectCovers } from "@/lib/public-content";

export default async function FocusedPage() {
  const [clients, posts, projectCovers] = await Promise.all([
    getClients(),
    getPosts("en"),
    getProjectCovers(FOCUSED_HOME_PROJECTS.map((project) => project.slug)),
  ]);

  // Only the fields the cards render, as plain objects: Prisma records carry
  // symbol keys that cannot cross into a Client Component.
  const previews = posts.slice(0, 12).map((post) => ({
    id:         post.id,
    slug:       post.slug,
    title:      post.title,
    tags:       [...post.tags],
    excerpt:    post.excerpt,
    coverImage: post.coverImage,
  }));

  return (
    <>
      <SmoothScroll />
      <HomeFocused clients={clients} posts={previews} projectCovers={projectCovers} />
    </>
  );
}
