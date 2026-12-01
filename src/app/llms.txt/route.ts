import { DATA } from "@/data/resume";
import { getSitePages } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const pages = getSitePages();
  const sitePages = pages.filter((page) => !page.path.startsWith("/blog/"));
  const blogPages = pages.filter((page) => page.path.startsWith("/blog/"));

  const lines = [
    `# ${DATA.name}`,
    "",
    `> ${DATA.description}`,
    "",
    "## Pages",
    ...sitePages.map((page) => `- [${page.title}](${page.url}): ${page.description}`),
    "",
    "## Blog posts",
    ...blogPages.map(
      (page) =>
        `- [${page.title}](${page.url}): ${page.description} (published ${page.lastModified})`
    ),
    "",
    "## Projects",
    ...DATA.projects.map(
      (project) =>
        `- ${project.title}: ${project.description}${
          project.href ? ` ${project.href}` : ""
        }`
    ),
    "",
    "## About",
    DATA.summary.replace(/\n+/g, " "),
    "",
    "## Contact",
    `- Email: ${DATA.contact.email}`,
    `- GitHub: ${DATA.contact.social.GitHub.url}`,
    `- LinkedIn: ${DATA.contact.social.LinkedIn.url}`,
    "",
    "## Optional",
    `- [Full site text](${DATA.url}/llms-full.txt): every public page and blog post as plain text.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
