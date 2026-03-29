import { useTheme } from '../contexts/ThemeContext'
import ThemeSwitcher from './ThemeSwitcher'
import TogglePanel from './TogglePanel'
import MarqueeTicker from './MarqueeTicker'
import './Header.css'

export default function Header() {
  const { theme } = useTheme()

  return (
    <header className="pwh-header">
      <div className="pwh-header__inner pwh-container">
        <div className="pwh-header__logo">
          <img
            src={theme.logoFile}
            alt={`Pro Wrestling Hub — ${theme.name}`}
            className="pwh-header__logo-img"
            height={60}
          />
        </div>

        <div className="pwh-header__center">
          <div className="pwh-header__eyebrow">THE DEFINITIVE SOURCE FOR</div>
          <h1 className="pwh-header__title">PRO WRESTLING HUB</h1>
          <div className="pwh-header__tagline">{theme.subtitle} · {theme.era}</div>
        </div>

        <div className="pwh-header__controls">
          <TogglePanel />
          <ThemeSwitcher />
        </div>
      </div>
      <MarqueeTicker />
    </header>
  )
}
