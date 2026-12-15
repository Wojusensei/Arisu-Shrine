# 有栖神社网页

线上落地页与文档站的源码。视觉沿用正式站的纸色、宋体、朱色和凸起面板；组件层使用 React + Tailwind CSS + shadcn/ui，交互布局参考 Vercel 文档站的克制做法。

## 构建

```bash
npm install
npm run build
```

`npm run build` 会读取 `../server/webtools/notes/*.md`，生成 `src/generated/content.json`，再把 `/`、`/notes` 和 17 个文档页预渲染成静态 HTML，产物在 `dist/`。Node 只在构建时使用，生产环境仍是 Caddy 直接托管静态文件。

## 发布

把 `dist/` 的内容同步到 Caddy 的 web 根目录即可，不需要改 Caddyfile，也不需要重启容器。HTML 是每页预渲染的，文档直达链接、标题、canonical 和正文对爬虫可见；主题、搜索和手机目录在浏览器里由 JS 接管。

旧的 `server/webtools/build_notes.py` 只对应上一版文档模板，不要在新站上再跑，否则会覆盖 `/notes` 下的新页面。

## 本地开发

```bash
npm run dev
```

打开 http://127.0.0.1:8100/ 。明暗主题与正式站共用 `arisu-web-theme`；搜索支持 `/` 与 `⌘K`。
