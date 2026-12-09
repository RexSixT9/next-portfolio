# Amal Raj K V — Portfolio

Personal portfolio and blog of **Amal Raj K V**, a software developer focused on web and mobile application development.

**Live:** [r6t9.space](https://www.r6t9.space)

Built with Next.js, React, TypeScript, Tailwind CSS, shadcn/ui and Magic UI.

## Preview

| Desktop                                        | Mobile                                          |
| ---------------------------------------------- | ----------------------------------------------- |
| <img src="./public/screenshots/desktop.jpg" alt="Desktop view of r6t9.space" width="700"> | <img src="./public/screenshots/mobile.jpg" alt="Mobile view of r6t9.space" width="240"> |

## Features

- Responsive, theme-aware (light/dark) UI with animated sections
- Projects, skills, education and about content driven by a single data file
- MDX blog with syntax highlighting and an RSS feed
- SEO ready: metadata, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`
- Security headers set in [`next.config.mjs`](./next.config.mjs)

## Tech stack

| Layer     | Tools                                              |
| --------- | -------------------------------------------------- |
| Framework | Next.js 16, React 19, TypeScript                   |
| Styling   | Tailwind CSS 4, shadcn/ui, Magic UI, Lucide icons  |
| Animation | Motion                                              |
| Content   | Content Collections, MDX, Shiki, react-markdown    |
| Tooling   | pnpm, ESLint, Vercel                               |

## Getting started

**Requirements:** Node.js 24.x and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm lint   # check linting
pnpm build  # production build
pnpm start  # serve the production build
```

## Configuration

Copy the example env file and adjust as needed:

```bash
cp .env.example .env.local
```

| Variable                            | Purpose                                             |
| ----------------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`              | Canonical URL for metadata, sitemap, robots and LLM text files. Defaults to `https://www.r6t9.space`. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional Google Search Console token.            |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION`    | Optional Bing Webmaster Tools token.             |

Only the variables you set produce a verification meta tag.

## Editing content

Almost everything on the homepage comes from one file: [`src/data/resume.tsx`](./src/data/resume.tsx).

- Identity, hero copy and About text → `name`, `description`, `summary`
- Links and socials → `url`, `contact`
- Skills, education and projects → `skills`, `education`, `projects`

Blog posts are `.mdx` files in [`content/`](./content).

### Images

Local images live under `public/`:

| Path                 | Use                                   |
| -------------------- | ------------------------------------- |
| `public/me.jpg`      | Avatar                                |
| `public/brand/`      | Theme-aware header logos              |
| `public/projects/`   | Project screenshots                   |
| `public/education/`  | Education logos                       |
| `public/skills/`     | Skill logos                           |
| root of `public/`    | Favicons, Apple touch icon, PWA icons |

Replace the files or update the matching paths in `src/data/resume.tsx`. Favicons, brand logos and theme-color metadata are configured in `src/app/layout.tsx` and `src/app/manifest.ts`.

## Project structure

```
content/          MDX blog posts
public/           Images, icons and fonts
src/app/          Routes, metadata, sitemap, robots, RSS
src/components/   UI, magicui and section components
src/data/         resume.tsx — all portfolio content
src/lib/          Helpers
```

## Author

**Amal Raj** — Software Developer | Web and Mobile Application Development
Kochi, Kerala, India

- Website: [r6t9.space](https://www.r6t9.space)
- GitHub: [RexSixT9](https://github.com/RexSixT9)
- LinkedIn: [amalrxj](https://linkedin.com/in/amalrxj)
- Email: [amalrxj@protonmail.com](mailto:amalrxj@protonmail.com)

## License

Copyright (c) 2026 Amal Raj. Based on [Dillion Verma's portfolio template](https://github.com/dillionverma/portfolio), copyright (c) 2024 Dillion Verma.

Licensed under the [MIT License](./LICENSE).
