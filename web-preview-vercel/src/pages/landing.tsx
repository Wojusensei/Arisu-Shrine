import { useEffect } from "react"
import { Link } from "react-router-dom"
import {
  BookOpen,
  Clock,
  Code,
  Dices,
  Download,
  House,
  MessagesSquare,
  Monitor,
  ScrollText,
  UserRound,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { pageMap, release } from "@/lib/content"

const FEATURES = [
  {
    icon: MessagesSquare,
    title: "有栖茶话",
    description: "帖子、评论与板块讨论",
    href: "/notes/chat",
  },
  {
    icon: ScrollText,
    title: "神社祝部",
    description: "绘马、奉仕会与神社日志",
    href: "/notes/shrine",
  },
  {
    icon: Dices,
    title: "神社游会",
    description: "每日御签、御签榜与在线统计",
    href: "/notes/play",
  },
  {
    icon: House,
    title: "我的客房",
    description: "资料、收藏、御守与设置",
    href: "/notes/profile",
  },
]

const DOC_LINKS = [
  { slug: "install", icon: Download },
  { slug: "register", icon: UserRound },
  { slug: "tech", icon: Code },
  { slug: "faq", icon: BookOpen },
  { slug: "changelog", icon: Clock },
  { slug: "contact", icon: MessagesSquare },
]

export function LandingPage() {
  useEffect(() => {
    document.title = "有栖神社"
  }, [])

  return (
    <main className="flex-1">
      <section className="relative flex min-h-[calc(100svh-61px)] items-center justify-center overflow-hidden px-6 pb-[104px] pt-16 text-center max-sm:min-h-[calc(100svh-57px)] max-sm:px-3.5">
        <span className="hero-sun" aria-hidden="true" />
        <svg className="hero-torii" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M0.8 3.7Q12 1.3 23.2 3.7L23.2 5.9Q12 3.5 0.8 5.9ZM2.7 6.1L21.3 6.1L21.3 7.9L2.7 7.9ZM10.7 7.9L13.3 7.9L13.3 10.7L10.7 10.7ZM3.5 10.7L20.5 10.7L20.5 12.5L3.5 12.5ZM5.7 7.9L8 7.9L8 22.2L5.7 22.2ZM16 7.9L18.3 7.9L18.3 22.2L16 22.2Z" />
        </svg>

        <div className="relative z-[1] flex w-full flex-col items-center">
          <div className="relative mb-[26px] flex size-[184px] items-center justify-center max-sm:size-[150px]">
            <span className="hero-ring" aria-hidden="true" />
            <img
              src="/logo_red.png"
              width="106"
              height="106"
              alt="有栖神社"
              className="relative z-[1] size-[106px] rounded-[28px] shadow-[0_14px_34px_var(--accent-shadow)] max-sm:size-[88px] max-sm:rounded-[24px]"
            />
          </div>

          <h1 className="m-0 text-[clamp(40px,6.6vw,60px)] font-semibold leading-[1.18] tracking-[0.18em] text-[var(--ink)] [text-indent:.18em] max-sm:tracking-[0.14em] max-sm:[text-indent:.14em]">
            有栖<span className="text-[var(--accent)]">神社</span>
          </h1>

          <p className="mt-[18px] max-w-[610px] text-[15.5px] leading-[2] text-[var(--muted-text)]">
            论坛、绘马、御签
            <span className="whitespace-nowrap">与个人主页</span>
          </p>

          <div className="mt-8 grid w-[min(440px,100%)] grid-cols-2 gap-3.5 max-[420px]:grid-cols-1">
            <Button size="lg" asChild>
              <a href="https://arisushrine.com/login">
                <Monitor />
                打开网页版
              </a>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <a href={release.apkUrl}>
                <Download />
                下载安卓客户端
              </a>
            </Button>
          </div>

          <p className="mt-4 text-[12.5px] tracking-[0.05em] text-[var(--faint)]">
            {`网页版无需安装 · 客户端 ${release.version} · ${release.size}`}
          </p>
        </div>
      </section>

      <section
        id="features"
        className="scroll-mt-[79px] border-t border-[var(--hairline)] pb-7 pt-16"
      >
        <div className="mx-auto w-full max-w-[1120px] px-6 max-sm:px-3.5">
          <div>
            <p className="text-[11.5px] tracking-[0.14em] text-[var(--accent)]">功能</p>
            <h2 className="mt-[7px] text-[28px] font-semibold tracking-[0.05em] text-[var(--ink)] max-sm:text-[24px]">
              主要功能
            </h2>
          </div>

          <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
            {FEATURES.map((feature) => (
              <Link
                key={feature.title}
                to={feature.href}
                className="panel-raised panel-raised-hover flex flex-col gap-[13px] rounded-[18px] px-5 pb-6 pt-[22px] text-inherit no-underline max-[560px]:flex-row max-[560px]:items-start max-[560px]:gap-3.5 max-[560px]:p-[18px]"
              >
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] border border-[var(--accent-line)] bg-[var(--tint)] text-[var(--accent)]">
                  <feature.icon className="size-[17px]" />
                </span>
                <div>
                  <h3 className="mb-1 text-[17px] font-semibold tracking-[0.03em] text-[var(--ink)]">
                    {feature.title}
                  </h3>
                  <p className="text-[13.5px] leading-[1.8] text-[var(--muted-text)]">
                    {feature.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-[76px] pt-9">
        <div className="mx-auto w-full max-w-[1120px] px-6 max-sm:px-3.5">
          <div className="panel-raised grid grid-cols-[1.05fr_0.95fr] gap-11 overflow-hidden rounded-[24px] px-10 py-9 shadow-[var(--raise-lg)] max-[900px]:grid-cols-1 max-sm:px-5">
            <div className="flex flex-col justify-center">
              <h2 className="mb-2.5 mt-[7px] text-[30px] font-semibold tracking-[0.04em] text-[var(--ink)] max-sm:text-[26px]">
                有栖神社文档
              </h2>
              <p className="mb-5 max-w-[420px] text-[14.5px] leading-[1.9] text-[var(--muted-text)]">
                网页版、安装、注册、功能与账号管理。
              </p>
              <Button
                variant="outline"
                className="h-11 self-start rounded-[12px] px-[17px] text-[14.5px]"
                asChild
              >
                <Link to="/notes">
                  <BookOpen />
                  阅读文档
                </Link>
              </Button>
            </div>

            <div className="flex flex-col justify-center border-l border-[var(--hairline)] pl-9 max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:pl-0 max-[900px]:pt-6">
              {DOC_LINKS.map(({ slug, icon: Icon }) => {
                const page = pageMap.get(slug)
                if (!page) return null
                return (
                  <Link
                    key={slug}
                    to={`/notes/${slug}`}
                    className="group flex items-center gap-2.5 border-b border-[var(--hairline)] py-[11px] text-[14px] text-[var(--muted-text)] transition-colors last:border-b-0 hover:text-[var(--accent)]"
                  >
                    <Icon className="size-4 shrink-0 text-[var(--faint)] transition-colors group-hover:text-[var(--accent)]" />
                    <span>{page.title}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
