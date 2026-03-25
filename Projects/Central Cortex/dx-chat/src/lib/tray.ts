/**
 * Tauri system tray integration helpers.
 * Gracefully no-ops in non-Tauri environments.
 */

/** Returns true if running inside a Tauri app shell. */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/** Update the tray icon tooltip/badge with unread count. */
export async function reportUnreadCount(count: number): Promise<void> {
  if (!isTauri()) return;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('set_unread_count', { count });
  } catch (err) {
    console.warn('[tray] set_unread_count failed:', err);
  }
}

/** Listen for the 'new-chat' event emitted by the tray "New Chat" menu item. */
export async function onNewChatFromTray(callback: () => void): Promise<() => void> {
  if (!isTauri()) return () => {};
  try {
    const { listen } = await import('@tauri-apps/api/event');
    const unlisten = await listen('new-chat', () => callback());
    return unlisten;
  } catch (err) {
    console.warn('[tray] Failed to listen for new-chat event:', err);
    return () => {};
  }
}
