import { useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import { DocPageView } from "@/pages/doc-page"
import { DocsHomePage } from "@/pages/docs-home"
import { LandingPage } from "@/pages/landing"

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <ThemeProvider>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <Routes>
          {/* 首页归论坛（Go 后端）：静态站整体让到 /home，落地页在这里 */}
          <Route path="/home" element={<LandingPage />} />
          <Route path="/notes" element={<DocsHomePage />} />
          <Route path="/notes/:slug" element={<DocPageView />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
        <SiteFooter />
      </div>
    </ThemeProvider>
  )
}
