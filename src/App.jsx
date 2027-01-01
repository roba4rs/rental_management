import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, Sofa, Receipt, ChartLine, Settings } from 'lucide-react'

const TABS = [
  { path: '/', en: 'Dashboard', am: 'ዳሽቦርድ', Icon: LayoutDashboard },
  { path: '/items', en: 'Items', am: 'ዕቃዎች', Icon: Sofa },
  { path: '/rentals', en: 'Rentals', am: 'ኪራዮች', Icon: Receipt },
  { path: '/report', en: 'Report', am: 'ሪፖርት', Icon: ChartLine },
  { path: '/settings', en: 'Settings', am: 'ቅንብሮች', Icon: Settings },
]

function NavLinks() {
  return TABS.map(({ path, en, am, Icon }) => (
    <NavLink key={path} to={path} end={path === '/'} className="nav-link">
      <Icon size={20} />
      <span>
        {en}
        <small lang="am">{am}</small>
      </span>
    </NavLink>
  ))
}

function Screen({ en, am }) {
  return (
    <>
      <h1>{en}</h1>
      <p lang="am">{am}</p>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <aside className="sidebar">
        <div className="brand">Leona Decor</div>
        <NavLinks />
      </aside>

      <main className="main">
        <Routes>
          {TABS.map(({ path, en, am }) => (
            <Route key={path} path={path} element={<Screen en={en} am={am} />} />
          ))}
        </Routes>
      </main>

      <nav className="mobile-nav">
        <NavLinks />
      </nav>
    </BrowserRouter>
  )
}