import { Routes, Route, Navigate } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProfilePage from './pages/ProfilePage'
import JobsPage from './pages/Jobs'
import FitScorePage from './pages/FitScore'
import TailorPage from './pages/Tailor'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', background: '#0F172A' }}>
      <NavBar />
      <Routes>
        <Route path="/" element={<Navigate to="/profile" replace />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id/score" element={<FitScorePage />} />
        <Route path="/jobs/:id/tailor" element={<TailorPage />} />
        <Route path="*" element={<Navigate to="/profile" replace />} />
      </Routes>
    </div>
  )
}
