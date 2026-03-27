import { Outlet } from 'react-router-dom'
import { EcosystemNav } from './EcosystemNav'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout() {
  return (
    <>
      <EcosystemNav />
      <Sidebar />
      <Topbar />
      <main className="app-layout">
        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </>
  )
}
