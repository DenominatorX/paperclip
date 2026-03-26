import React from 'react'
import { Chat } from './components/Chat'
import { PopupChatWindow } from './components/PopupChatWindow'
import './App.css'

class PopupErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-aim-bg-primary text-aim-text-primary gap-3 p-4">
          <p className="font-semibold text-sm">Pop-out window error</p>
          <p className="text-xs text-aim-text-muted text-center max-w-xs">
            {this.state.error?.message ?? 'An unexpected error occurred. Please close this window and try again.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  // Detect popup mode: ?popup=1&thread=<threadId>
  const params = new URLSearchParams(window.location.search);
  const isPopup = params.get('popup') === '1';
  const popupThreadId = params.get('thread') ?? '';

  if (isPopup && popupThreadId) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        <PopupErrorBoundary>
          <PopupChatWindow threadId={popupThreadId} />
        </PopupErrorBoundary>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Chat />
    </div>
  )
}

export default App
