import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LoginPage } from './components/auth/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ProjectBoardPage } from './pages/ProjectBoardPage'
import { AgentRosterPage } from './pages/AgentRosterPage'
import { IssueDetailPage } from './pages/IssueDetailPage'
import { ProviderHubPage } from './pages/ProviderHubPage'
import { WizardPage } from './pages/WizardPage'
import { AdminPage } from './pages/AdminPage'
import { SettingsPage } from './pages/SettingsPage'
import { UserGuidePage } from './pages/UserGuidePage'
import { ForcePasswordChangePage } from './pages/ForcePasswordChangePage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { useAppStore } from './store/app'

function ThemeInitializer() {
  const theme = useAppStore((s) => s.theme)
  useEffect(() => {
    document.body.className = theme === 'default' ? '' : `theme-${theme}`
  }, [theme])
  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeInitializer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/force-password-change" element={<ProtectedRoute />}>
          <Route index element={<ForcePasswordChangePage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectBoardPage />} />
            <Route path="/projects/:projectId/board" element={<ProjectBoardPage />} />
            <Route path="/projects/:projectId/issues" element={<ProjectBoardPage />} />
            <Route path="/issues/:identifier" element={<IssueDetailPage />} />
            <Route path="/agents" element={<AgentRosterPage />} />
            <Route path="/wizard" element={<WizardPage />} />
            <Route path="/providers" element={<ProviderHubPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/guide" element={<UserGuidePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
