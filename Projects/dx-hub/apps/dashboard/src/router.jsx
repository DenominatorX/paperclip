import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import DashboardLayout from './layouts/DashboardLayout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import SettingsPage from './pages/SettingsPage'

const Loader = () => (
  <div className="flex items-center justify-center py-32">
    <div className="w-8 h-8 border-2 border-accent-gold/30 border-t-accent-gold rounded-full animate-spin" />
  </div>
)

// Lazy-loaded pages (must be at module level)
const OuraOverview = lazy(() => import('./components/oura/OuraOverview'))
const SleepDashboard = lazy(() => import('./components/oura/SleepDashboard'))
const ReadinessDashboard = lazy(() => import('./components/oura/ReadinessDashboard'))
const ActivityDashboard = lazy(() => import('./components/oura/ActivityDashboard'))
const HeartRateDashboard = lazy(() => import('./components/oura/HeartRateDashboard'))
const BodyDashboard = lazy(() => import('./components/oura/BodyDashboard'))
const StressDashboard = lazy(() => import('./components/oura/StressDashboard'))
const WorkoutsDashboard = lazy(() => import('./components/oura/WorkoutsDashboard'))
const OuraSettings = lazy(() => import('./components/oura/OuraSettings'))

const OmiOverview = lazy(() => import('./components/omi/OmiOverview'))
const ConversationExplorer = lazy(() => import('./components/omi/ConversationExplorer'))
const MemoryManager = lazy(() => import('./components/omi/MemoryManager'))
const ActionItemsDashboard = lazy(() => import('./components/omi/ActionItemsDashboard'))
const OmiAnalytics = lazy(() => import('./components/omi/OmiAnalytics'))
const OmiSettings = lazy(() => import('./components/omi/OmiSettings'))

const GoveeOverview = lazy(() => import('./components/govee/GoveeOverview'))
const DeviceGrid = lazy(() => import('./components/govee/DeviceGrid'))
const DeviceControlPanel = lazy(() => import('./components/govee/DeviceControlPanel'))
const SensorDashboard = lazy(() => import('./components/govee/SensorDashboard'))
const SceneManager = lazy(() => import('./components/govee/SceneManager'))
const GoveeSettings = lazy(() => import('./components/govee/GoveeSettings'))

function S({ children }) {
  return <Suspense fallback={<Loader />}>{children}</Suspense>
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<HomePage />} />

        <Route path="oura">
          <Route index element={<S><OuraOverview /></S>} />
          <Route path="sleep" element={<S><SleepDashboard /></S>} />
          <Route path="readiness" element={<S><ReadinessDashboard /></S>} />
          <Route path="activity" element={<S><ActivityDashboard /></S>} />
          <Route path="heart" element={<S><HeartRateDashboard /></S>} />
          <Route path="body" element={<S><BodyDashboard /></S>} />
          <Route path="stress" element={<S><StressDashboard /></S>} />
          <Route path="workouts" element={<S><WorkoutsDashboard /></S>} />
          <Route path="settings" element={<S><OuraSettings /></S>} />
        </Route>

        <Route path="omi">
          <Route index element={<S><OmiOverview /></S>} />
          <Route path="conversations" element={<S><ConversationExplorer /></S>} />
          <Route path="memories" element={<S><MemoryManager /></S>} />
          <Route path="action-items" element={<S><ActionItemsDashboard /></S>} />
          <Route path="analytics" element={<S><OmiAnalytics /></S>} />
          <Route path="settings" element={<S><OmiSettings /></S>} />
        </Route>

        <Route path="govee">
          <Route index element={<S><GoveeOverview /></S>} />
          <Route path="devices" element={<S><DeviceGrid /></S>} />
          <Route path="device/:id" element={<S><DeviceControlPanel /></S>} />
          <Route path="sensors" element={<S><SensorDashboard /></S>} />
          <Route path="scenes" element={<S><SceneManager /></S>} />
          <Route path="settings" element={<S><GoveeSettings /></S>} />
        </Route>

        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
