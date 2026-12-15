import { Link, useLocation } from "react-router-dom"

const GITHUB = "https://github.com/Wojusensei/Arisu-Shrine"

export function SiteFooter() {
  const location = useLocation()
  const isDocs = location.pathname.startsWith("/notes")

  return (
    <footer className="border-t border-[var(--hairline)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3.5 px-6 py-6 text-[12.5px] tracking-[0.03em] text-[var(--faint)] max-sm:px-3.5">
        <span>
          {isDocs ? "有栖神社文档" : "有栖神社"}
        </span>
        <div className="flex flex-wrap items-center gap-[18px]">
          <Link
            to="/notes"
            className="text-[var(--muted-text)] no-underline transition-colors hover:text-[var(--accent)]"
          >
            文档
          </Link>
          <Link
            to="/notes/download"
            className="text-[var(--muted-text)] no-underline transition-colors hover:text-[var(--accent)]"
          >
            下载客户端
          </Link>
          <Link
            to="/notes/contact"
            className="text-[var(--muted-text)] no-underline transition-colors hover:text-[var(--accent)]"
          >
            用户群
          </Link>
          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--muted-text)] no-underline transition-colors hover:text-[var(--accent)]"
          >
            GitHub 仓库
          </a>
        </div>
      </div>
    </footer>
  )
}
