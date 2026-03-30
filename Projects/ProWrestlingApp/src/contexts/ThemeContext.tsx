import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { THEMES, getCSSVars, type ThemeId, type ThemeMeta } from '../themes'

interface ToggleSettings {
  marquee: boolean
  bgEffects: boolean
  scanlines: boolean
  glowEffects: boolean
}

interface ThemeContextValue {
  themeId: ThemeId
  theme: ThemeMeta
  setThemeId: (id: ThemeId) => void
  toggles: ToggleSettings
  setToggle: (key: keyof ToggleSettings, value: boolean) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    return (localStorage.getItem('pwh-theme') as ThemeId) || 'gazette'
  })

  const [toggles, setToggles] = useState<ToggleSettings>(() => {
    try {
      const saved = localStorage.getItem('pwh-toggles')
      return saved ? JSON.parse(saved) : {
        marquee: false,
        bgEffects: false,
        scanlines: false,
        glowEffects: false,
      }
    } catch {
      return { marquee: false, bgEffects: false, scanlines: false, glowEffects: false }
    }
  })

  const theme = THEMES[themeId]

  useEffect(() => {
    const vars = getCSSVars(theme)
    const root = document.documentElement
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v))
    root.setAttribute('data-theme', themeId)
    root.setAttribute('data-bg-effect', toggles.bgEffects ? theme.bgEffect : 'none')
    document.title = `Pro Wrestling Hub — ${theme.name}`
  }, [theme, themeId, toggles.bgEffects])

  useEffect(() => {
    localStorage.setItem('pwh-toggles', JSON.stringify(toggles))
  }, [toggles])

  function setThemeId(id: ThemeId) {
    setThemeIdState(id)
    localStorage.setItem('pwh-theme', id)
  }

  function setToggle(key: keyof ToggleSettings, value: boolean) {
    setToggles(prev => ({ ...prev, [key]: value }))
  }

  return (
    <ThemeContext.Provider value={{ themeId, theme, setThemeId, toggles, setToggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
