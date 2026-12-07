# Amal Raj K V — Portfolio

Personal portfolio for Amal Raj K V, a software developer focused on web and mobile application development.

Built with Next.js, React, TypeScript, Tailwind CSS, shadcn/ui and Magic UI, and designed to be deployed on Vercel.

## Edit content

Almost everything on the homepage comes from one file: [`src/data/resume.tsx`](./src/data/resume.tsx).

- Identity, hero copy and About text: `name`, `description`, `summary`
- Links and socials: `url`, `contact`
- Skills, education and projects: `skills`, `education`, `projects`

Blog posts live as `.mdx` files in [`content/`](./content).

## Site URL

Canonical URLs, Open Graph metadata, JSON-LD, `sitemap.xml`, `robots.txt` and the LLM text files use `NEXT_PUBLIC_SITE_URL` if set. The canonical host is `https://www.r6t9.space`:

```bash
NEXT_PUBLIC_SITE_URL=https://www.r6t9.space
```

If it is not set, the value in `src/data/resume.tsx` is used as the fallback.

## Search engine verification

Add either meta tag from Google Search Console or Bing Webmaster Tools:

```bash
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your-google-token
NEXT_PUBLIC_BING_SITE_VERIFICATION=your-bing-token
```

Only the variables you set produce a verification meta tag.

## Run locally

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

To check the project:

```bash
pnpm lint
pnpm build
```

## Images

Local images live under `public/`:

- Avatar: `public/me.jpg`
- Brand logos: `public/brand/` (theme-aware horizontal logos used in the header)
- Favicons/app icons: root of `public/` (light/dark favicon variants, Apple touch icon, PWA icons)
- Project screenshots: `public/projects/`
- Education logos: `public/education/`
- Skill logos: `public/skills/`

Favicons and app icons live at the root of `public/`. The light and dark favicon variants are selected through the `icons` metadata in `src/app/layout.tsx`, and theme-color metadata is also configured there. PWA icons come from `src/app/manifest.ts`.

To change the avatar, project screenshots, education logos or skill logos, replace the files or update the matching paths in `src/data/resume.tsx`. Brand logos, favicons, app icons and theme-color metadata are configured separately in `src/app/layout.tsx`, `src/app/manifest.ts` and `public/`.

## Author

**Amal Raj** — Software Developer | Web and Mobile Application Development<br>
Kochi, Kerala, India

- Website: [r6t9.space](https://www.r6t9.space)
- GitHub: [RexSixT9](https://github.com/RexSixT9)
- LinkedIn: [amalrxj](https://linkedin.com/in/amalrxj)
- Email: [amalrxj@protonmail.com](mailto:amalrxj@protonmail.com)

## License

Copyright (c) 2026 Amal Raj.<br>
Original template copyright (c) 2024 Dillion Verma; portfolio based on [Dillion Verma’s portfolio template](https://github.com/dillionverma/portfolio).

Licensed under MIT. See [LICENSE](./LICENSE).
