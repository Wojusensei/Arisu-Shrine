import { useEffect } from "react"
import { Link } from "react-router-dom"
import type { LucideIcon } from "lucide-react"
import {
  BookOpen,
  Code,
  Compass,
  Download,
  Landmark,
  Lock,
  MessagesSquare,
  Monitor,
} from "lucide-react"

import { DocsShell } from "@/components/docs-shell"
import { pageMap, release, sections } from "@/lib/content"

const SECTION_ICONS: Record<string, LucideIcon> = {
  start: Compass,
  guide: MessagesSquare,
  account: Lock,
  release: Download,
  project: Code,
  about: Landmark,
}

export function DocsHomePage() {
  useEffect(() => {
    document.title = "有栖神社文档"
  }, [])

  return (
    <DocsShell wide>
      <div className="flex items-center gap-3">
        <BookOpen className="size-[26px] shrink-0 text-[var(--accent)]" />
        <h1 className="m-0 text-[34px] font-semibold leading-[1.4] tracking-[0.02em] text-[var(--ink)] max-sm:text-[30px]">
          有栖神社文档
        </h1>
      </div>

      <p className="mb-[26px] mt-3 text-[15.5px] leading-[1.95] text-[var(--muted-text)]">
        网页版、安装、注册、功能与账号管理。
      </p>

      <a
        href="https://arisushrine.com/login"
        className="panel-raised panel-raised-hover mb-3.5 flex flex-col gap-0.5 rounded-[16px] px-5 py-[17px] text-inherit no-underline"
      >
        <span className="text-[11.5px] tracking-[0.1em] text-[var(--faint)]">
          无需安装
        </span>
        <span className="flex items-center gap-2 text-[19px] font-semibold tracking-[0.04em] text-[var(--ink)]">
          <Monitor className="size-[18px] shrink-0" />
          打开网页版
        </span>
        <span className="text-[12.5px] text-[var(--muted-text)]">
          浏览器直接使用，账号与客户端通用
        </span>
      </a>

      <Link
        to="/notes/download"
        className="panel-raised panel-raised-hover mb-8 flex flex-col gap-0.5 rounded-[16px] px-5 py-[17px] text-inherit no-underline"
      >
        <span className="text-[11.5px] tracking-[0.1em] text-[var(--faint)]">
          当前稳定版
        </span>
        <span className="flex items-center gap-2 text-[19px] font-semibold tracking-[0.04em] text-[var(--ink)]">
          <Download className="size-[18px] shrink-0" />
          下载客户端
        </span>
        <span className="text-[12.5px] text-[var(--muted-text)]">
          {release.version} · {release.size} · {release.android} 及以上
        </span>
      </Link>

      {sections.map((section) => {
        const Icon = SECTION_ICONS[section.key] ?? Compass
        const first = pageMap.get(section.pages[0])
        return (
          <section key={section.key} id={section.key} className="mt-9 scroll-mt-[79px]">
            <Link
              to={first ? `/notes/${first.slug}` : "/notes"}
              className="group inline-flex items-center gap-2.5 text-[var(--ink)] no-underline"
            >
              <Icon className="size-[18px] shrink-0 text-[var(--accent)]" />
              <div className="min-w-0">
                <h2 className="m-0 text-[20px] font-semibold transition-colors group-hover:text-[var(--accent)] max-sm:text-[19px]">
                  {section.title}
                </h2>
                <span className="mt-1 block text-[13.5px] leading-[1.7] text-[var(--muted-text)] transition-colors group-hover:text-[var(--accent)]">
                  {section.summary}
                </span>
              </div>
            </Link>

            <div className="mt-1 grid grid-cols-2 gap-x-8 max-sm:grid-cols-1">
              {section.pages.map((slug) => {
                const page = pageMap.get(slug)
                if (!page) return null
                return (
                  <Link
                    key={slug}
                    to={`/notes/${slug}`}
                    className="group flex min-h-[50px] items-center gap-4 border-b border-[var(--hairline)] py-[11px] text-inherit no-underline transition-colors max-sm:py-[13px]"
                  >
                    <span className="min-w-0">
                      <strong className="block text-[15px] font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                        {page.title}
                      </strong>
                      <span className="mt-0.5 block text-[12.5px] leading-[1.7] text-[var(--faint)]">
                        {page.summary}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </DocsShell>
  )
}
