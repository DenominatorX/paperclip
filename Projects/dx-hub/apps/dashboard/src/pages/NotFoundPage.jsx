import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      <div className="text-6xl font-bold text-txt-muted mb-2">404</div>
      <p className="text-txt-muted mb-6">Page not found</p>
      <Link to="/" className="btn-primary flex items-center gap-2">
        <Home size={16} /> Back to Dashboard
      </Link>
    </div>
  )
}
