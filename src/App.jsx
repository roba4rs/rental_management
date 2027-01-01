import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import NewRental from './pages/NewRental'
import UploadTest from './components/UploadTest'

const leaf = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 4c0 10-3 15-9 15-7 0-9-10-2-12 4-1 7 0 11-3Z"/><path d="M5 21 16 10"/></svg>
const chevron = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
const bell = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>

const TABS = [
  { path: '/', en: 'Dashboard', am: 'ዳሽቦርድ', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> },
  { path: '/items', en: 'Items', am: 'ዕቃዎች', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 18v3m14-3v3"/><path d="M4 10a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-2-2Z"/></svg> },
  { path: '/rentals', en: 'Rentals', am: 'ኪራዮች', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3 8 5l4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2Z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg> },
  { path: '/report', en: 'Report', am: 'ሪፖርት', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18M7 15l4-5 3 3 6-7"/></svg> },
  { path: '/settings', en: 'Settings', am: 'ቅንብሮች', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h8m6 0h4M3 17h3m6 0h9"/><circle cx="14" cy="7" r="3"/><circle cx="9" cy="17" r="3"/></svg> },
]

const Am = ({ children }) => <small lang="am" className="am">{children}</small>

function NavLinks() {
  return TABS.map(({ path, en, am, icon }) => (
    <NavLink key={path} to={path} end={path === '/'} className="nav-link">
      {icon}
      <span>{en}<small lang="am">{am}</small></span>
    </NavLink>
  ))
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">{leaf}</span>
        <div>Leona Decor<small>YOUR EVERYDAY, SIMPLIFIED</small></div>
      </div>
      <p className="nav-caption">WORKSPACE<Am>የሥራ ቦታ</Am></p>
      <nav aria-label="Main navigation"><NavLinks /></nav>
      <div className="sidebar-foot">
        <div className="demo-card">
          {leaf}
          <strong>A little more clarity.<Am>ትንሽ ተጨማሪ ግልጽነት</Am></strong>
          Your rentals, materials, and returns. Everything in one calm place.
          <Am>ኪራዮች፣ ዕቃዎችና ተመላሾች በአንድ ቦታ</Am>
        </div>
        <div className="profile">
          <span className="avatar">LD</span>
          <div><strong>Leona Decor</strong><small>Rental workspace</small></div>
        </div>
      </div>
    </aside>
  )
}

function Topbar() {
  const { pathname } = useLocation()
  const tab = TABS.findLast((t) => pathname.startsWith(t.path)) ?? TABS[0]
  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <Am>የሥራ ቦታ</Am>{chevron} <strong>{tab.en}<Am>{tab.am}</Am></strong>
      </div>
      <div className="mobile-brand brand">
        <span className="brand-mark">{leaf}</span>Leona Decor
      </div>
      <div className="top-actions">
        <span className="offline"><i></i> Offline-ready mockup<Am>ያለ ኢንተርኔት የሚሠራ ናሙና</Am></span>
        <button className="icon-button" aria-label="Notifications">{bell}</button>
        <span className="avatar">LD</span>
      </div>
    </header>
  )
}

function Screen({ en, am }) {
  return (
    <>
      <h1>{en}</h1>
      <p className="welcome-am" lang="am">{am}</p>
    </>
  )
}

function LogoutButton() {
  return (
    <button className="logout-button" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
      Log out · <span lang="am">ውጣ</span>
    </button>
  )
}

export default function App() {
  // undefined = still checking, null = logged out
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  if (!session) return <Login />

  return (
    <BrowserRouter>
      <Sidebar />
      <div className="main-shell">
        <Topbar />
        <main>
          <Routes>
            <Route path="/rentals/new" element={<NewRental />} />
            {TABS.map(({ path, en, am }) => (
              <Route key={path} path={path} element={
                <>
                  <Screen en={en} am={am} />
                  {(path === '/' || path === '/rentals') && (
                    <Link to="/rentals/new" className="new-rental-link">
                      + New rental · <span lang="am">አዲስ ኪራይ</span>
                    </Link>
                  )}
                  {path === '/settings' && (
                    <>
                      <UploadTest />
                      <LogoutButton />
                    </>
                  )}
                </>
              } />
            ))}
          </Routes>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation"><NavLinks /></nav>
    </BrowserRouter>
  )
}