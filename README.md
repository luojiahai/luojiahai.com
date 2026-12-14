# luojiahai.com

[中文](./README.zh.md)

The source code of [luojiahai.com](https://luojiahai.com), my personal
website.

## Stack

- [Svelte](https://svelte.dev) / [SvelteKit](https://svelte.dev/docs/kit)
- [Tailwind CSS](https://tailwindcss.com)
- [Velite](https://velite.js.org)
- [Cloudflare Workers](https://workers.cloudflare.com) via
  `@sveltejs/adapter-cloudflare`

The whole site is prerendered at build time and served as static assets from
Cloudflare's edge. The worker runs three things:

- The redirect for URLs without a language prefix. It picks the language from
  the `lang` cookie, then `Accept-Language`, then English, and is never
  cached.
- The RSS feeds, cached with the Cloudflare Cache API.
- `/api/social`, live profile stats for the social hover cards, cached with
  the Cloudflare Cache API.

## Content

Velite turns `content/` into typed data:

- `content/posts/YYYY-MM-DD title/<lang>.md`: one file per translation, with
  images alongside, served under `/{lang}/posts`.
- `content/categories/posts.yml`: the categories posts can use.
- `content/pages/<slug>/<lang>.md`: standalone page prose, such as About.
- `content/projects/projects.yml` and `content/use/use.yml`: the project
  list and the gear list.

## Develop and deploy

- `pnpm dev`: start the local dev server.
- `pnpm check`: type-check the project.
- `pnpm build`: build the site, including prerendered pages and OG images.
- `pnpm preview`: build and preview locally in the Workers runtime.
- `pnpm deploy`: build and deploy to Cloudflare Workers. In Cloudflare's CI,
  only `main` deploys to production. Other branches upload a preview version.
- `pnpm upload`: build and upload a preview version without a production
  release.
- `pnpm icons`: regenerate the site icons from `static/icon.svg` and the
  header avatar from `assets/avatar.jpg`.
