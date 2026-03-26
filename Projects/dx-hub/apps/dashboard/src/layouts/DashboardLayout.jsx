import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import useSettingsStore from '@/stores/useSettingsStore'

export default function DashboardLayout() {
  const sidebarCollapsed = useSettingsStore((s) => s.sidebarCollapsed)

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <div
        className="transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? 64 : 240 }}
      >
        <Header />
        <main className="p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
