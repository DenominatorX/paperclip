import React, { useEffect, useState } from 'react'
import { Chat } from './components/Chat'
import { PopupChatWindow } from './components/PopupChatWindow'
import { useConfigStore } from './lib/ai/config'
import { pullFromCloud } from './lib/sync/service'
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

/** Update banner shown when a new version is available. */
function UpdateBanner({ version, onInstall, onDismiss }: { version: string; onInstall: () => void; onDismiss: () => void }) {
  return (
    <div className="fixed bottom-4 right-4 z-[9999] bg-aim-bg-secondary border border-aim-accent/50 rounded-[--radius-lg] shadow-xl p-4 max-w-xs">
      <p className="text-sm font-semibold text-aim-text-primary mb-1">Update available — v{version}</p>
      <p className="text-xs text-aim-text-muted mb-3">A new version of DX-Chat is ready to install.</p>
      <div className="flex gap-2">
        <button
          onClick={onInstall}
          className="flex-1 bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse text-xs font-medium px-3 py-1.5 rounded-[--radius-md] transition-colors"
        >
          Install &amp; Restart
        </button>
        <button
          onClick={onDismiss}
          className="text-aim-text-muted hover:text-aim-text-primary text-xs px-3 py-1.5 rounded-[--radius-md] transition-colors"
        >
          Later
        </button>
      </div>
    </div>
  );
}

function App() {
  const [updateVersion, setUpdateVersion] = useState<string | null>(null);
  const [updateInstaller, setUpdateInstaller] = useState<(() => Promise<void>) | null>(null);
  const { config } = useConfigStore();

  // Pull cloud sync on startup (if configured)
  useEffect(() => {
    const url = config.cloudflareWorkerUrl?.trim();
    const token = config.cloudflareWorkerToken?.trim();
    if (!url || !token) return;
    pullFromCloud(url, token).catch((err) => {
      console.warn('[sync] startup pull failed:', err);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for updates on startup (Tauri env only)
  useEffect(() => {
    let cancelled = false;
    async function checkForUpdate() {
      try {
        // Dynamic import so the web build doesn't break when Tauri APIs are absent
        const { check } = await import('@tauri-apps/plugin-updater');
        const update = await check();
        if (!cancelled && update?.available) {
          setUpdateVersion(update.version);
          setUpdateInstaller(() => async () => {
            await update.downloadAndInstall();
            const { relaunch } = await import('@tauri-apps/plugin-process');
            await relaunch();
          });
        }
      } catch {
        // Not in Tauri context or update check failed — silently ignore
      }
    }
    checkForUpdate();
    return () => { cancelled = true; };
  }, []);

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
      {updateVersion && updateInstaller && (
        <UpdateBanner
          version={updateVersion}
          onInstall={updateInstaller}
          onDismiss={() => setUpdateVersion(null)}
        />
      )}
    </div>
  )
}

export default App
