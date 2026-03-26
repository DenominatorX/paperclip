/**
 * DX-Chat Notification Engine
 * Wraps Browser Notifications API with permission management.
 */

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  return Notification.requestPermission();
}

export function getNotificationPermission(): NotificationPermission {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission;
}

export interface NotifyOptions {
  title: string;
  body?: string;
  icon?: string;
  tag?: string;
  onClick?: () => void;
}

export function showNotification(opts: NotifyOptions): Notification | null {
  if (!('Notification' in window)) return null;
  if (Notification.permission !== 'granted') return null;

  const notification = new Notification(opts.title, {
    body: opts.body,
    icon: opts.icon || '/vite.svg',
    tag: opts.tag,
    silent: true,
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
    opts.onClick?.();
  };

  setTimeout(() => notification.close(), 5000);
  return notification;
}

let windowFocused = true;

if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => { windowFocused = true; });
  window.addEventListener('blur', () => { windowFocused = false; });
  document.addEventListener('visibilitychange', () => {
    windowFocused = document.visibilityState === 'visible';
  });
}

export function isWindowFocused(): boolean {
  return windowFocused;
}
