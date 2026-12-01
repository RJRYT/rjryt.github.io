<h1 align="center">
  <br/>
  RJRYT Official Portfolio
  <br/>
</h1>

<p align="center">
  A portfolio that loads faster than your ex replies.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tailwind-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind"/>
  <img src="https://img.shields.io/badge/Framer%20Motion-12.23-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion"/>
  <img src="https://img.shields.io/badge/GitHub%20Pages-Static-222222?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages"/>
</p>

---

## What this is

A personal portfolio for **RJRYT**, a MERN stack developer who builds things that actually work (mostly). It's a statically generated React site that prerenders every route for SEO, because I care about Google more than I care about sleep.

## What it does

- **Projects archive** — Browse, search, filter, and sort every project I've ever built. Includes Discord bots, SA-MP scripts, full-stack web apps, and that one Minecraft cat game no one asked for.
- **Project detail pages** — Each project gets its own SEO-optimized page with markdown case studies, tech stacks, live demos, and source links.
- **Blog** — Technical writing about MERN, MongoDB, Express security, and other things I pretend to be an expert in.
- **Custom cursor** — Because every developer portfolio needs a cursor that follows your mouse like a lost puppy. Respects `prefers-reduced-motion` because I'm not a monster.
- **Dark mode** — Toggle between dark and light. Your eyes will thank you at 3 AM.
- **Short links** — `/r/github`, `/r/linkedin`, `/r/sponsor` — because long URLs are for people with free time.
- **Contact form** — Spam-protected via reCAPTCHA, submits through FormSubmit, and actually emails me. Probably.
- **Prerendered HTML** — Every route is statically rendered at build time. Fast Lighthouse scores, happy search engines.

## Unique stuff (the bits I'm actually proud of)

| Feature                              | Why it matters                                                                                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Route prerendering**               | `scripts/prerender.jsx` SSR-renders every blog post, project, and redirect route at build time. Static HTML with client-side hydration. Best of both worlds. |
| **Schema.org JSON-LD**               | Every page ships with structured data (WebSite, Person, SoftwareSourceCode, BreadcrumbList). Googlebot gets a warm hug.                                      |
| **Custom cursor + view transitions** | Mouse-following cursor with spring physics, plus theme-toggle view transitions using the View Transition API. Fancy, but optional.                           |
| **Related content engine**           | Projects and blog posts suggest related content by shared technologies/tags and recency. Keeps people clicking.                                              |
| **Filterable project archive**       | Search by title/tech/category, filter by status, sort by date/title. Built without a backend because I hate databases on weekends.                           |

## Tech stack (in case you're recruiting)

React 18 · Vite · Tailwind CSS v4 · Framer Motion · React Router · React Helmet Async · TanStack Query · shadcn/ui (Radix) · React Markdown · Lucide React · Zod · TypeScript · GitHub Pages

## Project structure

```
src/
├── main.jsx           # React entry point
├── App.jsx            # App shell, router, providers
├── lib/               # Analytics, reCAPTCHA, utilities
├── hooks/             # use-toast, use-mobile
├── components/        # UI, layout, sections, animations
├── pages/             # Route-level pages
├── content/           # Markdown: projects & blog posts
└── utils/             # Content loaders: projects, blog, redirects
scripts/
├── prerender.jsx      # Static HTML prerenderer
├── generate-sitemap.mjs # Sitemap + robots.txt
├── generate-llms.mjs    # llms.txt for AI crawlers
└── seo-check.mjs        # SEO validation
```

## Getting started

```bash
# Clone it
git clone https://github.com/RJRYT/rjryt.github.io.git
cd rjryt.github.io

# Install
npm install

# Dev server (localhost:8080)
npm run dev

# Build for production
npm run build

# Preview the build
npm run preview

# Lint
npm run lint

# Format
npm run format
```

## Deployment

Pushes to the default branch trigger GitHub Pages deployment. The build pipeline runs `vite build`, then prerenders all routes, generates the sitemap, runs SEO checks, and produces `llms.txt`. Zero servers. Zero cold starts. Zero excuses.

---

<p align="center">
  Built with <3, caffeine, and questionable life decisions by <a href="https://rjryt.com">RJRYT</a>.
  <br/>
  <sub>If you found a bug, congratulations. Open an issue. I'll fix it eventually.</sub>
</p>
