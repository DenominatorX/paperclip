import { Chat } from './components/Chat'
import { PopupChatWindow } from './components/PopupChatWindow'
import './App.css'

function App() {
  // Detect popup mode: ?popup=1&thread=<threadId>
  const params = new URLSearchParams(window.location.search);
  const isPopup = params.get('popup') === '1';
  const popupThreadId = params.get('thread') ?? '';

  if (isPopup && popupThreadId) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        <PopupChatWindow threadId={popupThreadId} />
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
