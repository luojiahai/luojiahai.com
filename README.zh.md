# luojiahai.com

[English](./README.md)

这里是我的个人网站 [luojiahai.com](https://luojiahai.com) 的源码。

## 技术栈

- [Svelte](https://svelte.dev) / [SvelteKit](https://svelte.dev/docs/kit)
- [Tailwind CSS](https://tailwindcss.com)
- [Velite](https://velite.js.org)
- [Cloudflare Workers](https://workers.cloudflare.com)（通过 `@sveltejs/adapter-cloudflare`）

整个站点在构建期预渲染，作为静态资源由 Cloudflare 边缘节点分发。Worker 中只运行三件事：

- 无语言前缀 URL 的重定向。依次按 `lang` cookie、`Accept-Language`、英文选择语言，响应不缓存。
- RSS 订阅源，使用 Cloudflare Cache API 做边缘缓存。
- `/api/social`，即社交悬浮卡片的实时账号数据，使用 Cloudflare Cache API 做边缘缓存。

## 内容

Velite 把 `content/` 转成带类型的数据：

- `content/posts/YYYY-MM-DD title/<lang>.md`：每个译文一个文件，图片放在同一目录，对应 `/{lang}/posts`。
- `content/categories/posts.yml`：文章可用的分类。
- `content/pages/<slug>/<lang>.md`：独立页面的正文，例如关于页。
- `content/projects/projects.yml` 和 `content/use/use.yml`：项目列表和装备列表。

## 开发与部署

- `pnpm dev`：启动本地开发服务器。
- `pnpm check`：类型检查。
- `pnpm build`：构建站点，包含预渲染页面与 OG 图片。
- `pnpm preview`：构建并在本地 Workers 运行时中预览。
- `pnpm deploy`：构建并部署到 Cloudflare Workers。在 Cloudflare 的 CI 中，只有 `main` 分支部署到生产环境，其他分支只上传预览版本。
- `pnpm upload`：构建并上传预览版本，不发布到生产环境。
- `pnpm icons`：从 `assets/icon.svg` 重新生成站点图标，并从 `assets/avatar.jpg` 重新生成页眉头像。
