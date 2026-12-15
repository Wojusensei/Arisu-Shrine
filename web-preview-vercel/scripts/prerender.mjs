import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const ROOT = path.resolve(import.meta.dirname, "..")
const DIST = path.join(ROOT, "dist")
const SSR = path.join(ROOT, ".ssr", "entry-server.js")
const content = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "generated", "content.json"), "utf8")
)

const { render } = await import(pathToFileURL(SSR).href)

const ORIGIN = "https://arisushrine.com"

const routes = [
  {
    path: "/home",
    url: `${ORIGIN}/home/`,
    title: "有栖神社",
    description: "有栖神社 Android 客户端：论坛、绘马、御签与个人主页。",
  },
  {
    path: "/notes",
    url: `${ORIGIN}/notes/`,
    title: "有栖神社文档",
    description: "安装、注册、功能与账号管理。",
  },
  ...content.pages.map((page) => ({
    path: `/notes/${page.slug}`,
    url: `${ORIGIN}/notes/${page.slug}/`,
    title: `${page.title} — 有栖神社文档`,
    description: page.summary,
  })),
]

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8")

for (const route of routes) {
  const markup = render(route.path)
  if (!markup.includes("<h1")) {
    throw new Error(`${route.path}: 预渲染结果里没有 h1`)
  }

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<link rel="canonical"[^>]*\/>/,
      `<link rel="canonical" href="${escapeHtml(route.url)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeHtml(route.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${escapeHtml(route.url)}" />`
    )
    .replace(
      '<div id="root"></div>',
      () => `<div id="root">${markup}</div>`
    )

  const output =
    route.path === "/"
      ? path.join(DIST, "index.html")
      : path.join(DIST, route.path, "index.html")
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, html)
}

console.log(`[prerender] ${routes.length} 个页面`)
