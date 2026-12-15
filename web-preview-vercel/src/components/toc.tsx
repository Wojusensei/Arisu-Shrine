import { useEffect, useState } from "react"

import type { Heading } from "@/lib/content"
import { cn } from "@/lib/utils"

export function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id ?? "")

  useEffect(() => {
    setActive(headings[0]?.id ?? "")
    if (headings.length === 0) return

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => Boolean(element))
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "-80px 0px -72% 0px", threshold: 0 }
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <div className="text-[12.5px] leading-[1.7]">
      <div className="mb-2 text-[11.5px] tracking-[0.12em] text-[var(--faint)]">
        本页目录
      </div>
      <ul className="m-0 list-none border-l border-[var(--hairline)] p-0">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={cn(
                "-ml-px block border-l-2 py-1 pr-0 transition-colors hover:text-[var(--accent)]",
                heading.level === 3
                  ? "pl-[22px] text-[12px] text-[var(--faint)]"
                  : "pl-2.5 text-[var(--muted-text)]",
                active === heading.id
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-transparent"
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
