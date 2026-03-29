import { NavLink } from 'react-router-dom'
import { useTheme } from '../contexts/ThemeContext'
import './NavBar.css'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/rosters', label: 'Rosters', icon: '👥' },
  { to: '/championships', label: 'Championships', icon: '🏆' },
  { to: '/results', label: 'Results', icon: '📋' },
  { to: '/history', label: 'History', icon: '📜' },
  { to: '/weekly-preview', label: 'Weekly Preview', icon: '📅' },
  { to: '/wrestlecrap', label: 'WrestleCrap', icon: '💩' },
]

export default function NavBar() {
  const { theme } = useTheme()

  return (
    <nav className={`pwh-nav pwh-nav--${theme.navStyle}`} role="navigation" aria-label="Main navigation">
      <div className="pwh-nav__inner pwh-container">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `pwh-nav__link ${isActive ? 'active' : ''}`}
          >
            <span className="pwh-nav__icon">{item.icon}</span>
            <span className="pwh-nav__label">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
