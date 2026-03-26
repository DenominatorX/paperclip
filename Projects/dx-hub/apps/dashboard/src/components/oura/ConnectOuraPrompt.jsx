import { Wifi, AlertCircle } from 'lucide-react'
import { getAuthorizeUrl } from '@/api/oura'

/**
 * Prompt shown when the user hasn't connected their Oura Ring,
 * or when a 401 auth error occurs.
 */
export default function ConnectOuraPrompt({ isAuthError = false }) {
  const handleConnect = () => {
    window.open(getAuthorizeUrl(), '_blank', 'width=600,height=700')
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-oura-dim flex items-center justify-center mb-5">
        {isAuthError ? (
          <AlertCircle size={28} className="text-amber-400" />
        ) : (
          <Wifi size={28} className="text-oura-light" />
        )}
      </div>
      <h2 className="text-lg font-semibold text-txt mb-2">
        {isAuthError ? 'Oura Session Expired' : 'Connect Your Oura Ring'}
      </h2>
      <p className="text-sm text-txt-muted mb-6 max-w-md">
        {isAuthError
          ? 'Your Oura access token has expired. Please reconnect to continue viewing your health data.'
          : 'Link your Oura Ring account to see real-time sleep, readiness, activity, and body metrics.'}
      </p>
      <button
        onClick={handleConnect}
        className="px-6 py-2.5 rounded-lg bg-oura text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
      >
        <Wifi size={16} />
        {isAuthError ? 'Reconnect Oura Ring' : 'Connect Oura Ring'}
      </button>
    </div>
  )
}
