import { Children, cloneElement, isValidElement, useState } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import { Link } from "react-router-dom"
import rehypeSlug from "rehype-slug"
import remarkCjkFriendly from "remark-cjk-friendly"
import remarkGfm from "remark-gfm"
import { Check, Copy, Download, MessagesSquare } from "lucide-react"

import { release, releases } from "@/lib/content"
import { cn } from "@/lib/utils"

type CalloutKind = "note" | "warning" | "tip"

const CALLOUT_TITLES: Record<CalloutKind, string> = {
  note: "注意",
  warning: "警告",
  tip: "提示",
}

function flattenText(node: React.ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child)
      if (isValidElement<{ children?: React.ReactNode }>(child)) {
        return flattenText(child.props.children)
      }
      return ""
    })
    .join("")
}

function takeCallout(
  children: React.ReactNode
): { kind: CalloutKind; content: React.ReactNode } | null {
  const blocks = Children.toArray(children).filter(
    (node) => !(typeof node === "string" && node.trim() === "")
  )
  const first = blocks[0]
  if (!isValidElement<{ children?: React.ReactNode }>(first)) return null

  const inner = Children.toArray(first.props.children)
  const index = inner.findIndex((node) => typeof node === "string")
  if (index === -1) return null

  const match = (inner[index] as string).match(/^\[!(NOTE|WARNING|TIP)\]\s*\n?/)
  if (!match) return null

  const remaining = (inner[index] as string).slice(match[0].length)
  const nextInner = [...inner]
  if (remaining) nextInner[index] = remaining
  else nextInner.splice(index, 1)

  const firstParagraph = cloneElement(first, {}, ...nextInner)
  return {
    kind: match[1].toLowerCase() as CalloutKind,
    content: [firstParagraph, ...blocks.slice(1)],
  }
}

function QqCard({ group }: { group: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle")

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(group)
      setState("copied")
    } catch {
      setState("manual")
    }
    window.setTimeout(() => setState("idle"), 1600)
  }

  return (
    <div className="my-[1.3em] flex flex-wrap items-center justify-between gap-[18px] rounded-[10px] border border-[var(--hairline)] bg-[var(--panel)] px-[18px] py-4">
      <div className="flex items-center gap-3">
        <MessagesSquare className="size-4 shrink-0 text-[var(--faint)]" />
        <div>
          <span className="block text-[11.5px] tracking-[0.12em] text-[var(--faint)]">
            QQ 群
          </span>
          <span className="mt-0.5 block text-[24px] font-semibold tracking-[0.06em] tabular-nums text-[var(--ink)] max-sm:text-[21px]">
            {group}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={copy}
        className="flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--accent-line)] bg-[var(--tint)] px-3 py-2 text-[13px] leading-[1.4] text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)]"
      >
        {state === "copied" ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
        {state === "copied" ? "已复制" : state === "manual" ? "请手动复制" : "复制群号"}
      </button>
    </div>
  )
}

function DownloadButton() {
  return (
    <a
      href={release.apkUrl}
      download
      className="download-button my-4 mb-1.5 flex flex-col items-center justify-center gap-[3px] rounded-[14px] bg-[var(--accent)] px-5 py-[15px] text-center leading-[1.4] text-[var(--accent-text)] no-underline shadow-[0_8px_20px_var(--accent-shadow)] transition-[filter] hover:brightness-105"
    >
      <span className="flex items-center gap-2">
        <Download className="size-[18px] shrink-0" />
        <span className="text-[16px] font-semibold tracking-[0.08em]">
          下载安卓客户端
        </span>
      </span>
      <span className="text-[12px] tracking-[0.04em] opacity-80">
        {release.version} · {release.size}
      </span>
    </a>
  )
}

function ReleaseList({ count }: { count: number }) {
  return (
    <div className="my-[1.3em]">
      {releases.slice(0, count).map((item) => (
        <div key={item.version}>
          <h3 className="mb-1 mt-4 text-[16px] font-semibold text-[var(--ink)]">
            {item.version} · {item.date}
          </h3>
          <ul className="mb-3 list-disc pl-6">
            <li className="text-[14.5px] leading-[1.8] text-[var(--body)]">
              {item.type}：{item.note}
            </li>
          </ul>
        </div>
      ))}
    </div>
  )
}

function AnchorHeading({
  level,
  id,
  children,
  className,
  ...props
}: React.ComponentProps<"h2"> & { level: 2 | 3 }) {
  const Tag = level === 2 ? "h2" : "h3"
  return (
    <Tag id={id} className={cn("group", className)} {...props}>
      {children}
      {id ? (
        <a
          href={`#${id}`}
          aria-hidden="true"
          tabIndex={-1}
          className="heading-anchor"
        >
          #
        </a>
      ) : null}
    </Tag>
  )
}

const components: Components = {
  h2: ({ node: _node, id, children, className, ...props }) => (
    <AnchorHeading level={2} id={id} className={className} {...props}>
      {children}
    </AnchorHeading>
  ),
  h3: ({ node: _node, id, children, className, ...props }) => (
    <AnchorHeading level={3} id={id} className={className} {...props}>
      {children}
    </AnchorHeading>
  ),
  a: ({ node: _node, href = "", children, ...props }) => {
    if (href.startsWith("/notes/")) {
      const to = href.replace(/\/+$/, "") || "/notes"
      return (
        <Link to={to} {...props}>
          {children}
        </Link>
      )
    }
    const external = /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    )
  },
  p: ({ children }) => {
    const token = flattenText(children).trim()
    const qq = token.match(/^\[\[qq:([^\]]+)\]\]$/)
    if (qq) return <QqCard group={qq[1]} />
    if (token === "[[download]]") return <DownloadButton />
    const releaseToken = token.match(/^\[\[releases:(\d+)\]\]$/)
    if (releaseToken) return <ReleaseList count={Number(releaseToken[1])} />
    return <p>{children}</p>
  },
  blockquote: ({ children }) => {
    const callout = takeCallout(children)
    if (!callout) return <blockquote>{children}</blockquote>
    return (
      <div className="callout my-[1.3em] rounded-r-[8px] border-l-2 border-[var(--accent)] bg-[var(--pill-bg)] py-[13px] pl-[18px] pr-4 text-[15px] leading-[1.9]">
        <p className="callout-title text-[12.5px] font-semibold tracking-[0.08em] text-[var(--accent)]">
          {CALLOUT_TITLES[callout.kind]}
        </p>
        <div>{callout.content}</div>
      </div>
    )
  },
  table: ({ node: _node, children, className, ...props }) => (
    <div className="mb-[1.2em] mt-[1.2em] overflow-x-auto rounded-[10px] border border-[var(--hairline)]">
      <table
        className={cn(
          "w-full min-w-[420px] border-collapse text-[14.5px] leading-[1.75] max-sm:text-[14px]",
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ node: _node, children, ...props }) => (
    <thead className="bg-[var(--pill-bg)]" {...props}>
      {children}
    </thead>
  ),
  tr: ({ node: _node, children, ...props }) => (
    <tr className="border-b border-[var(--hairline)] last:border-0" {...props}>
      {children}
    </tr>
  ),
  th: ({ node: _node, children, ...props }) => (
    <th
      className="whitespace-nowrap border-b border-[var(--hairline)] px-3 py-[9px] text-left font-semibold text-[var(--ink)]"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ node: _node, children, ...props }) => (
    <td
      className="border-b border-[var(--hairline)] px-3 py-[9px] align-top"
      {...props}
    >
      {children}
    </td>
  ),
}

export function Markdown({ source }: { source: string }) {
  return (
    <div className="docs-prose">
      <ReactMarkdown
        remarkPlugins={[remarkCjkFriendly, remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
