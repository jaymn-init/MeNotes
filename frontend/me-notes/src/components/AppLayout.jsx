import { NavLink, Outlet } from 'react-router-dom'
import LavaBackground from './background/lavaBackground.jsx'

function getNavLinkClassName({ isActive }) {
  return `navbar-link${isActive ? ' active' : ''}`
}

export default function AppLayout() {
  return (
    <div className="app-shell">
      <LavaBackground />
      <header className="app-header">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="brand-name">Me Notes</h1>
          <nav aria-label="Main navigation" className="navbar-links">
            <NavLink
              end
              className={getNavLinkClassName}
              to="/home"
            >
              Home
            </NavLink>
            <NavLink
              end
              className={getNavLinkClassName}
              to="/profile"
            >
              Profile
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="app-main mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
