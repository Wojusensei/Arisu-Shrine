import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BookOpen } from "lucide-react"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { content, pageMap, sections } from "@/lib/content"

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")

  const grouped = useMemo(() => {
    const value = query.trim().toLowerCase()
    const matched = value
      ? content.pages.filter((page) =>
          `${page.title} ${page.summary} ${page.text}`.toLowerCase().includes(value)
        )
      : content.pages
    const slugs = new Set(matched.map((page) => page.slug))

    return sections
      .map((section) => ({
        ...section,
        items: section.pages
          .map((slug) => pageMap.get(slug)!)
          .filter((page) => slugs.has(page.slug)),
      }))
      .filter((section) => section.items.length > 0)
  }, [query])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setQuery("")
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] max-w-[620px] gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">搜索文档</DialogTitle>
        <DialogDescription className="sr-only">输入关键词搜索文档。</DialogDescription>
        <Command shouldFilter={false} className="rounded-xl">
          <CommandInput
            autoFocus
            placeholder="搜索文档"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>没有找到匹配的页面。</CommandEmpty>
            {grouped.map((section) => (
              <CommandGroup key={section.key} heading={section.title}>
                {section.items.map((page) => (
                  <CommandItem
                    key={page.slug}
                    value={page.slug}
                    onSelect={() => {
                      onOpenChange(false)
                      setQuery("")
                      navigate(`/notes/${page.slug}`)
                    }}
                  >
                    <BookOpen className="text-muted-foreground" />
                    <span>{page.title}</span>
                    <span className="ml-auto max-w-[52%] truncate text-xs text-muted-foreground">
                      {page.summary}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
