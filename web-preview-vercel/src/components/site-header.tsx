import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Moon, Search, Sun } from "lucide-react"

import { SearchDialog } from "@/components/search-dialog"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const GITHUB = "https://github.com/Wojusensei/Arisu-Shrine"

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  )
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "border-b border-transparent py-1.5 text-[13px] tracking-[0.04em] transition-colors",
    isActive
      ? "border-[var(--accent)] text-[var(--accent)]"
      : "text-[var(--muted-text)] hover:text-[var(--ink)]"
  )

export function SiteHeader() {
  const { toggleTheme } = useTheme()
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const docsActive = location.pathname.startsWith("/notes")
  const downloadActive = location.pathname === "/notes/download"

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      if (event.key === "/" && !isTypingTarget(event.target) && !event.metaKey && !event.ctrlKey) {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg)]">
        <div className="mx-auto flex h-[61px] w-full max-w-[1280px] items-center gap-5 px-6 max-sm:h-[57px] max-sm:gap-2.5 max-sm:px-3.5">
          {/* 品牌 = 落地页（首页已由论坛接管，这里回 /home） */}
          <Link
            to="/home"
            className="flex shrink-0 items-center gap-[9px] text-[16px] font-semibold tracking-[0.1em] text-[var(--ink)] max-sm:gap-2 max-sm:text-[15px] max-[380px]:[&>span]:hidden"
            aria-label="有栖神社"
          >
            <img
              src="/logo_red.png"
              alt=""
              className="size-[30px] rounded-[8px] shadow-[0_5px_12px_var(--accent-shadow)] max-sm:size-7"
            />
            <span className="pt-0.5">有栖神社</span>
          </Link>

          <div className="ml-auto flex items-center gap-5 max-sm:gap-2.5">
          <nav className="hidden items-center gap-[18px] min-[721px]:flex" aria-label="站点导航">
            <Link
              to="/notes"
              className={cn(
                "border-b py-1.5 text-[13px] tracking-[0.04em] transition-colors max-sm:text-[12.5px]",
                docsActive
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-transparent text-[var(--muted-text)] hover:text-[var(--ink)]"
              )}
            >
              文档
            </Link>
            <Link
              to="/notes/download"
              className={cn(
                "border-b py-1.5 text-[13px] tracking-[0.04em] transition-colors max-sm:text-[12.5px]",
                downloadActive
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-transparent text-[var(--muted-text)] hover:text-[var(--ink)]"
              )}
            >
              下载
            </Link>
          </nav>

          <div className="flex items-center gap-3 max-sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="pill-control flex h-8 items-center gap-[7px] rounded-full px-[11px] text-[12.5px] text-[var(--muted-text)] transition-colors hover:text-[var(--ink)] max-sm:w-8 max-sm:justify-center max-sm:px-0"
            >
              <Search className="size-[15px]" />
              <span className="max-sm:hidden">搜索</span>
              <kbd className="rounded-[4px] border border-[var(--hairline)] px-1 text-[10.5px] leading-[1.2] text-[var(--faint)] max-sm:hidden">
                /
              </kbd>
            </button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="切换明暗"
              className="pill-control size-8 text-[var(--muted-text)] hover:bg-[var(--tint)] hover:text-[var(--ink)]"
            >
              <Moon className="size-4 dark:hidden" />
              <Sun className="hidden size-4 dark:block" />
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <a
                href={GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub 仓库"
                title="GitHub 仓库"
                className="pill-control size-8 text-[var(--muted-text)] hover:bg-[var(--tint)] hover:text-[var(--ink)]"
              >
                <GithubMark className="size-[17px]" />
              </a>
            </Button>
          </div>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  )
}
