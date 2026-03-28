import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { EcosystemNav } from './EcosystemNav'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { SetupWizard } from '../common/SetupWizard'
import { HelpDrawer } from '../common/HelpDrawer'
import { api } from '../../api/client'

export function AppLayout() {
  const [showWizard, setShowWizard] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    // Check setup status on mount — show wizard if not yet completed
    api.getSetupStatus().then((status) => {
      if (!status.completed) {
        setShowWizard(true)
      }
    })
  }, [])

  return (
    <>
      <EcosystemNav />
      <Sidebar />
      <Topbar onHelpOpen={() => setHelpOpen(true)} />
      <main className="app-layout">
        <div className="main-content">
          <Outlet />
        </div>
      </main>

      {showWizard && (
        <SetupWizard onComplete={() => setShowWizard(false)} />
      )}

      <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  )
}
