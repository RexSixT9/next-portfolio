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

Canonical URLs, Open Graph metadata and JSON-LD use `NEXT_PUBLIC_SITE_URL` if set. Set it to your deploy URL, for example:

```bash
NEXT_PUBLIC_SITE_URL=https://amalrajkv.vercel.app
```

If it is not set, the value in `src/data/resume.tsx` is used as the fallback.

## Run locally

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Images

Local images live under `public/`:

- Avatar: `public/me.jpg`
- Project screenshots: `public/projects/`
- Education logos: `public/education/`
- Skill logos: `public/skills/`

To change them, replace the files or update the matching paths in `src/data/resume.tsx`.

## License

Based on the [portfolio template by Dillion Verma](https://github.com/dillionverma/portfolio), licensed under MIT. See [LICENSE](./LICENSE).
