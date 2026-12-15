import { createContext, useCallback, useContext, type ReactNode } from "react"

type ThemeContextValue = {
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  toggleTheme: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const toggleTheme = useCallback(() => {
    const dark = document.documentElement.classList.toggle("dark")
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#0a0e14" : "#ede8e1")
    try {
      localStorage.setItem("arisu-web-theme", dark ? "dark" : "light")
    } catch {
      // 隐私模式下写不进去就只跟随本次会话
    }
  }, [])

  return (
    <ThemeContext.Provider value={{ toggleTheme }}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
