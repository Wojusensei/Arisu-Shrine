import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { DocsShell } from "@/components/docs-shell"
import { Markdown } from "@/components/markdown"
import {
  neighboursOf,
  pageOf,
  sectionOf,
  type DocPage,
} from "@/lib/content"
import { cn } from "@/lib/utils"

export function DocPageView() {
  const { slug } = useParams()
  const page = pageOf(slug)

  useEffect(() => {
    if (page) document.title = `${page.title} — 有栖神社文档`
  }, [page])

  if (!page) return <MissingPage />

  const section = sectionOf(page)
  const { previous, next } = neighboursOf(page)
  const related = page.related
    .map((relatedSlug) => pageOf(relatedSlug))
    .filter((entry): entry is DocPage => Boolean(entry))

  return (
    <DocsShell headings={page.headings}>
      <nav
        aria-label="面包屑"
        className="mb-3 flex flex-wrap items-center gap-1.5 text-[12.5px] text-[var(--faint)]"
      >
        <Link to="/notes" className="transition-colors hover:text-[var(--accent)]">
          文档
        </Link>
        <span>/</span>
        <Link
          to={`/notes/${section.pages[0]}`}
          className="transition-colors hover:text-[var(--accent)]"
        >
          {section.title}
        </Link>
        <span>/</span>
        <span className="text-[var(--muted-text)]">{page.title}</span>
      </nav>

      <header>
        <h1 className="m-0 text-[34px] font-semibold leading-[1.4] tracking-[0.02em] text-[var(--ink)] max-sm:text-[30px]">
          {page.title}
        </h1>
        <p className="mb-[26px] mt-3 text-[15.5px] leading-[1.95] text-[var(--muted-text)]">
          {page.summary}
        </p>
      </header>

      <Markdown source={page.body} />

      {related.length > 0 && (
        <div className="mt-[34px] rounded-[10px] border border-[var(--hairline)] bg-[var(--panel)] px-[18px] py-[15px]">
          <h2 className="mb-1.5 text-[11.5px] tracking-[0.1em] text-[var(--faint)]">
            相关页面
          </h2>
          <ul className="m-0 list-disc pl-[18px] text-sm">
            {related.map((entry) => (
              <li key={entry.slug} className="my-[3px]">
                <Link
                  to={`/notes/${entry.slug}`}
                  className="text-[var(--accent)] no-underline hover:underline"
                >
                  {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <nav
        aria-label="翻页"
        className="mt-10 flex justify-between gap-4 border-t border-[var(--hairline)] pt-5 max-sm:flex-col"
      >
        {previous ? (
          <Link
            to={`/notes/${previous.slug}`}
            className="group flex-1 text-[var(--muted-text)] no-underline max-w-[48%] max-sm:max-w-none"
          >
            <span className="mb-[3px] block text-[11.5px] tracking-[0.08em] text-[var(--faint)] transition-colors group-hover:text-[var(--accent)]">
              上一页
            </span>
            <strong className="block text-[14.5px] font-medium leading-[1.5] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
              {previous.title}
            </strong>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/notes/${next.slug}`}
            className={cn(
              "group ml-auto flex-1 text-right text-[var(--muted-text)] no-underline max-w-[48%] max-sm:ml-0 max-sm:max-w-none max-sm:text-left",
              !previous && "max-sm:max-w-none"
            )}
          >
            <span className="mb-[3px] block text-[11.5px] tracking-[0.08em] text-[var(--faint)] transition-colors group-hover:text-[var(--accent)]">
              下一页
            </span>
            <strong className="block text-[14.5px] font-medium leading-[1.5] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
              {next.title}
            </strong>
          </Link>
        ) : null}
      </nav>
    </DocsShell>
  )
}

function MissingPage() {
  useEffect(() => {
    document.title = "有栖神社文档"
  }, [])

  return (
    <DocsShell>
      <div className="py-16 text-center">
        <p className="text-sm text-[var(--muted-text)]">没有找到匹配的页面。</p>
        <Link
          to="/notes"
          className="mt-4 inline-flex items-center text-sm font-medium text-[var(--accent)] underline underline-offset-4"
        >
          文档首页
        </Link>
      </div>
    </DocsShell>
  )
}
