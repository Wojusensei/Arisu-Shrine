import raw from "@/generated/content.json"

export type Heading = {
  level: number
  text: string
  id: string
}

export type DocPage = {
  slug: string
  title: string
  summary: string
  section: string
  order: number
  date: string
  related: string[]
  body: string
  text: string
  headings: Heading[]
}

export type DocSection = {
  key: string
  title: string
  summary: string
  pages: string[]
}

export type Release = {
  version: string
  date: string
  type: string
  note: string
}

type Content = {
  release: {
    version: string
    size: string
    apkUrl: string
    date: string
    android: string
  }
  sections: DocSection[]
  pages: DocPage[]
  releases: Release[]
}

export const content = raw as Content
export const release = content.release
export const sections = content.sections
export const releases = content.releases

export const pageMap = new Map(content.pages.map((page) => [page.slug, page]))

export const flatPages = sections.flatMap((section) =>
  section.pages.map((slug) => pageMap.get(slug)!).filter(Boolean)
)

export function pageOf(slug: string | undefined): DocPage | undefined {
  return slug ? pageMap.get(slug) : undefined
}

export function sectionOf(page: DocPage): DocSection {
  return sections.find((section) => section.key === page.section) ?? sections[0]
}

export function neighboursOf(page: DocPage) {
  const index = flatPages.findIndex((entry) => entry.slug === page.slug)
  return {
    previous: index > 0 ? flatPages[index - 1] : undefined,
    next: index >= 0 && index < flatPages.length - 1 ? flatPages[index + 1] : undefined,
  }
}
