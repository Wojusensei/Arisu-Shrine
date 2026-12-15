import type { LucideIcon } from "lucide-react"
import {
  Code,
  Compass,
  Download,
  Home,
  Landmark,
  Lock,
  MessagesSquare,
} from "lucide-react"
import { Link, NavLink, useLocation } from "react-router-dom"

import { pageMap, sections } from "@/lib/content"
import { cn } from "@/lib/utils"

const SECTION_ICONS: Record<string, LucideIcon> = {
  start: Compass,
  guide: MessagesSquare,
  account: Lock,
  release: Download,
  project: Code,
  about: Landmark,
}

export function DocsSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation()
  const homeActive = location.pathname === "/notes" || location.pathname === "/notes/"

  return (
    <nav aria-label="文档目录" className="text-[13.5px]">
      <Link
        to="/notes"
        onClick={onNavigate}
        className={cn(
          "mb-3.5 flex items-center gap-[7px] rounded-r-[5px] border-l-2 px-2.5 py-[5px] font-semibold transition-colors",
          homeActive
            ? "border-[var(--accent)] bg-[var(--tint)] text-[var(--accent)]"
            : "border-transparent text-[var(--ink)] hover:text-[var(--accent)]"
        )}
      >
        <Home
          className={cn(
            "size-[13px] shrink-0",
            homeActive ? "text-[var(--accent)]" : "text-[var(--faint)]"
          )}
        />
        文档首页
      </Link>

      <div>
        {sections.map((section) => {
          const first = pageMap.get(section.pages[0])
          const Icon = SECTION_ICONS[section.key] ?? Compass
          return (
            <div key={section.key} className="mt-[18px]">
              <Link
                to={first ? `/notes/${first.slug}` : "/notes"}
                onClick={onNavigate}
                className="group mx-0 mb-[5px] flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] tracking-[0.12em] text-[var(--faint)] transition-colors hover:text-[var(--accent)]"
              >
                <Icon className="size-3 shrink-0 text-[var(--faint)] transition-colors group-hover:text-[var(--accent)]" />
                {section.title}
              </Link>
              <ul className="m-0 list-none p-0">
                {section.pages.map((slug) => {
                  const page = pageMap.get(slug)
                  if (!page) return null
                  return (
                    <li key={slug} className="my-px">
                      <NavLink
                        to={`/notes/${slug}`}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            "block rounded-r-[5px] border-l-2 px-2.5 py-[5px] leading-[1.55] transition-colors",
                            isActive
                              ? "border-[var(--accent)] bg-[var(--tint)] font-semibold text-[var(--accent)]"
                              : "border-transparent text-[var(--muted-text)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                          )
                        }
                      >
                        {page.title}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
