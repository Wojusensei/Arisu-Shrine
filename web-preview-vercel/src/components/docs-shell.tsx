import { useState } from "react"
import { Menu, Plus } from "lucide-react"

import { DocsSidebar } from "@/components/docs-sidebar"
import { Toc } from "@/components/toc"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import type { Heading } from "@/lib/content"
import { cn } from "@/lib/utils"

export function DocsShell({
  children,
  headings = [],
  wide = false,
}: {
  children: React.ReactNode
  headings?: Heading[]
  wide?: boolean
}) {
  const [navOpen, setNavOpen] = useState(false)
  const showToc = headings.length > 0

  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-[1280px] flex-1 grid-cols-1 px-6 py-[30px] pb-[72px] max-sm:px-3.5 max-sm:py-4 max-sm:pb-12",
        "min-[721px]:grid-cols-[218px_minmax(0,1fr)] min-[721px]:gap-[42px]",
        showToc && "min-[1180px]:grid-cols-[218px_minmax(0,1fr)_196px]"
      )}
    >
      <aside className="hidden min-[721px]:block">
        <div className="thin-scrollbar sticky top-[79px] max-h-[calc(100vh-97px)] overflow-y-auto">
          <DocsSidebar />
        </div>
      </aside>

      <div className="min-w-0">
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          className="mb-4 flex w-full items-center gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--panel)] px-3.5 py-2.5 text-left text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)] min-[721px]:hidden"
        >
          <Menu className="size-[15px] shrink-0 text-[var(--faint)]" />
          文档目录
        </button>

        <main
          className={cn(
            "w-full",
            wide ? "max-w-none" : "max-w-[760px]"
          )}
        >
          {showToc && (
            <details className="group mb-[18px] min-[1180px]:hidden">
              <summary className="flex list-none items-center gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--panel)] px-3.5 py-2.5 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)] [&::-webkit-details-marker]:hidden">
                <Plus className="size-[15px] shrink-0 text-[var(--faint)] transition-transform group-open:rotate-45" />
                本页目录
              </summary>
              <div className="mt-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--panel)] px-4 py-3">
                <ul className="space-y-1.5">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className={cn(
                          "block text-[13.5px] text-[var(--muted-text)] transition-colors hover:text-[var(--accent)]",
                          heading.level === 3 && "pl-4"
                        )}
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          )}

          {children}
        </main>
      </div>

      {showToc && (
        <aside className="hidden min-[1180px]:block">
          <div className="thin-scrollbar sticky top-[79px] max-h-[calc(100vh-97px)] overflow-y-auto">
            <Toc headings={headings} />
          </div>
        </aside>
      )}

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-[300px] overflow-y-auto p-0">
          <SheetTitle className="sr-only">文档目录</SheetTitle>
          <SheetDescription className="sr-only">文档目录</SheetDescription>
          <div className="p-5 pt-12">
            <DocsSidebar onNavigate={() => setNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
