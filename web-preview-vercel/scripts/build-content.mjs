import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import GithubSlugger from "github-slugger"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const SRC = path.resolve(ROOT, "../server/webtools/notes")
const WEB = path.resolve(ROOT, "../server/web")
const OUT = path.join(ROOT, "src/generated/content.json")

const SECTIONS = [
  { key: "start", title: "开始使用", summary: "安装、注册、界面导航与网页版。", order: 10 },
  { key: "guide", title: "使用指南", summary: "茶话、祝部、游会、赛钱与客房。", order: 20 },
  { key: "account", title: "账号与安全", summary: "设置、登录设备、举报与注销。", order: 30 },
  { key: "release", title: "版本与下载", summary: "网页版入口、客户端下载与版本记录。", order: 40 },
  { key: "project", title: "项目", summary: "技术栈、联系与社群。", order: 50 },
  { key: "about", title: "关于", summary: "缘起与常见问题。", order: 60 },
]

function fail(message) {
  console.error(`[content] ${message}`)
  process.exit(1)
}

function parseFrontmatter(text, file) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (!match) fail(`${file}: 缺少 frontmatter`)
  const meta = {}
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue
    const index = line.indexOf(":")
    if (index < 0) fail(`${file}: frontmatter 行缺少冒号：${line}`)
    meta[line.slice(0, index).trim()] = line.slice(index + 1).trim()
  }
  return { meta, body: text.slice(match[0].length).trim() + "\n" }
}

function readRelease() {
  // 落地页 2026-11-17 起在 /home（首页归论坛，index.html 只剩空壳），
  // 版本号与 APK 链接都从 home/index.html 读。旧路径兜底，避免首次构建顺序问题。
  const candidates = [path.join(WEB, "home/index.html"), path.join(WEB, "index.html")]
  const landing = candidates.map((p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "")).join("\n")
  const apk = landing.match(/href="(\/uploads\/arisu-[^"]+\.apk)"/)
  // 版本号取自落地页那行说明。文案会改（曾从「当前版本 vX · Y MB」改成
  // 「网页版无需安装 · 客户端 vX · Y MB」），所以只锚 vX.Y.Z.W 与 N MB，
  // 不锚前面的词——否则改一次文案就构建失败。
  const version = landing.match(/(v[0-9][0-9.]*[0-9])\s*·\s*([0-9]+\s*MB)/)
  if (!apk || !version) fail("落地页里找不到当前版本或 APK 地址")
  const changelog = fs
    .readFileSync(path.join(SRC, "changelog.md"), "utf8")
    .match(/^date:\s*(\d{4}-\d{2}-\d{2})/m)
  return {
    version: version[1],
    size: version[2],
    apkUrl: apk[1],
    date: changelog ? changelog[1] : "",
    android: "Android 8.0",
  }
}

function applyPlaceholders(body, release) {
  const values = {
    version: release.version,
    release_date: release.date,
    apk_size: release.size,
    apk_url: release.apkUrl,
    android: release.android,
  }
  return body.replace(/\{\{([a-z_]+)\}\}/g, (whole, key) => {
    if (!(key in values)) fail(`正文里有未知占位符 ${whole}`)
    return values[key]
  })
}

function transformDirectives(body) {
  const lines = body.split(/\r?\n/)
  const out = []
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]

    const callout = line.match(/^:::\s*(note|warning|tip)\s*$/)
    if (callout) {
      const inner = []
      i += 1
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) {
        inner.push(lines[i])
        i += 1
      }
      out.push(`> [!${callout[1].toUpperCase()}]`)
      for (const entry of inner) out.push(entry ? `> ${entry}` : ">")
      continue
    }

    const qq = line.match(/^:::\s*qq\s+(\S+)\s*$/)
    if (qq) {
      while (i + 1 < lines.length && !/^:::\s*$/.test(lines[i + 1])) i += 1
      if (i + 1 < lines.length) i += 1
      out.push(`[[qq:${qq[1]}]]`)
      continue
    }

    if (/^:::\s*download\s*$/.test(line)) {
      while (i + 1 < lines.length && !/^:::\s*$/.test(lines[i + 1])) i += 1
      if (i + 1 < lines.length) i += 1
      out.push("[[download]]")
      continue
    }

    const releases = line.match(/^:::\s*releases\s+(\d+)\s*$/)
    if (releases) {
      while (i + 1 < lines.length && !/^:::\s*$/.test(lines[i + 1])) i += 1
      if (i + 1 < lines.length) i += 1
      out.push(`[[releases:${releases[1]}]]`)
      continue
    }

    out.push(line)
  }
  return out.join("\n")
}

function plainInline(value) {
  return value
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .trim()
}

function headingsOf(body) {
  const slugger = new GithubSlugger()
  const headings = []
  const fence = { open: false }
  for (const line of body.split(/\r?\n/)) {
    if (/^```/.test(line)) {
      fence.open = !fence.open
      continue
    }
    if (fence.open) continue
    const match = line.match(/^(#{2,3})\s+(.+)\s*$/)
    if (!match) continue
    const text = plainInline(match[2])
    headings.push({ level: match[1].length, text, id: slugger.slug(text) })
  }
  return headings
}

function plainText(body) {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[\[(?:qq|releases|download)[^\]]*\]\]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function parseReleases(pages) {
  const changelog = pages.find((page) => page.slug === "changelog")
  if (!changelog) fail("找不到 changelog 页面")
  const rows = []
  for (const line of changelog.rawBody.split(/\r?\n/)) {
    if (!/^\|/.test(line)) continue
    const cells = line
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((cell) => cell.trim())
    if (cells.length < 4) continue
    if (cells[0] === "版本" || /^-+$/.test(cells[0])) continue
    rows.push({ version: cells[0], date: cells[1], type: cells[2], note: cells[3] })
  }
  return rows
}

function main() {
  const release = readRelease()
  const files = fs
    .readdirSync(SRC)
    .filter((file) => file.endsWith(".md"))
    .sort()

  const pages = files.map((file) => {
    const text = fs.readFileSync(path.join(SRC, file), "utf8")
    const { meta, body: rawBody } = parseFrontmatter(text, file)
    for (const key of ["slug", "title", "summary", "section", "order"]) {
      if (!meta[key]) fail(`${file}: frontmatter 缺少 ${key}`)
    }
    const section = SECTIONS.find((entry) => entry.key === meta.section)
    if (!section) fail(`${file}: 未知 section ${meta.section}`)
    const body = transformDirectives(applyPlaceholders(rawBody, release))
    return {
      slug: meta.slug,
      title: meta.title,
      summary: meta.summary,
      section: meta.section,
      order: Number(meta.order),
      date: meta.date || "",
      related: (meta.related || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      body,
      text: plainText(body),
      headings: headingsOf(body),
      rawBody,
    }
  })

  const releases = parseReleases(pages)
  pages.sort((a, b) => {
    const sectionDiff =
      SECTIONS.findIndex((entry) => entry.key === a.section) -
      SECTIONS.findIndex((entry) => entry.key === b.section)
    return sectionDiff || a.order - b.order
  })

  const output = {
    release,
    sections: SECTIONS.map((section) => ({
      key: section.key,
      title: section.title,
      summary: section.summary,
      pages: pages.filter((page) => page.section === section.key).map((page) => page.slug),
    })),
    pages: pages.map(({ rawBody, ...page }) => page),
    releases,
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(output, null, 2) + "\n")
  console.log(`[content] ${output.pages.length} 页 · ${output.releases.length} 条版本记录`)
}

main()
