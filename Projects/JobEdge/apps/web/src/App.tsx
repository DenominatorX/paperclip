import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import Landing from './pages/Landing'
import ProfilePage from './pages/ProfilePage'
import JobsPage from './pages/Jobs'
import FitScorePage from './pages/FitScore'
import TailorPage from './pages/Tailor'

export default function App() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  return (
    <div
      className="min-h-screen"
      style={{ background: '#0A1628' }}
    >
      {!isLanding && <NavBar />}

      <Routes>
        <Route path="/"                  element={<Landing />} />
        <Route path="/profile"           element={<ProfilePage />} />
        <Route path="/jobs"              element={<JobsPage />} />
        <Route path="/jobs/:id/score"    element={<FitScorePage />} />
        <Route path="/jobs/:id/tailor"   element={<TailorPage />} />
        <Route path="*"                  element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
