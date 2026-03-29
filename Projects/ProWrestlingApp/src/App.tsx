import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import NavBar from './components/NavBar'
import Home from './pages/Home'
import Rosters from './pages/Rosters'
import Championships from './pages/Championships'
import Results from './pages/Results'
import History from './pages/History'
import WeeklyPreview from './pages/WeeklyPreview'
import WrestleCrap from './pages/WrestleCrap'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rosters" element={<Rosters />} />
          <Route path="/championships" element={<Championships />} />
          <Route path="/results" element={<Results />} />
          <Route path="/history" element={<History />} />
          <Route path="/weekly-preview" element={<WeeklyPreview />} />
          <Route path="/wrestlecrap" element={<WrestleCrap />} />
        </Routes>
      </main>
      <footer className="pwh-footer">
        <div className="pwh-container">
          <div className="pwh-footer__inner">
            <span>Pro Wrestling Hub © 1999–2026</span>
            <span className="pwh-footer__sep">·</span>
            <span>All wrestling history for informational purposes</span>
            <span className="pwh-footer__sep">·</span>
            <span>Built for the squared circle</span>
          </div>
        </div>
      </footer>
    </BrowserRouter>
  )
}
