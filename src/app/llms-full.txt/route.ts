import { DATA } from "@/data/resume";
import { getSitePages, getSortedPosts, getPostSlug } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const pages = getSitePages();
  const posts = getSortedPosts();

  const sections = pages.map((page) => {
    const post = posts.find(
      (item) => `/blog/${getPostSlug(item)}` === page.path
    );

    const body = post
      ? post.content.replace(/<[^>]+>/g, "").trim()
      : page.description;

    return [
      `## ${page.title}`,
      "",
      `URL: ${page.url}`,
      `Published: ${page.lastModified ?? "n/a"}`,
      "",
      body,
      "",
    ].join("\n");
  });

  const projects = DATA.projects.map((project) =>
    [
      `### ${project.title}`,
      "",
      project.description,
      "",
      `Technologies: ${project.technologies.join(", ")}`,
      project.href ? `Link: ${project.href}` : "",
      "",
    ]
      .filter(Boolean)
      .join("\n")
  );

  const text = [
    `# ${DATA.name} — full site text`,
    "",
    `> ${DATA.description}`,
    "",
    `Location: ${DATA.location}`,
    `Email: ${DATA.contact.email}`,
    `GitHub: ${DATA.contact.social.GitHub.url}`,
    `LinkedIn: ${DATA.contact.social.LinkedIn.url}`,
    "",
    "## About",
    "",
    DATA.summary,
    "",
    "## Projects",
    "",
    ...projects,
    ...sections,
  ].join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
