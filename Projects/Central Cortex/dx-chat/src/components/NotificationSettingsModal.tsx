import React from 'react';
import { X, Volume2, VolumeX, Bell, BellOff, Play } from 'lucide-react';
import { useSoundStore } from '../lib/sounds/store';
import { previewSound, ALL_SOUNDS, SOUND_LABELS, type SoundName } from '../lib/sounds/engine';
import { requestNotificationPermission, getNotificationPermission } from '../lib/notifications/engine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationSettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const store = useSoundStore();
  const [notifPermission, setNotifPermission] = React.useState<NotificationPermission>('default');

  React.useEffect(() => {
    setNotifPermission(getNotificationPermission());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
  };

  const soundOptions: { value: SoundName | 'none'; label: string }[] = [
    { value: 'none', label: 'None' },
    ...ALL_SOUNDS.map((s) => ({ value: s, label: SOUND_LABELS[s] })),
  ];

  const eventLabels: Record<string, string> = {
    imReceived: 'Message Received',
    imSent: 'Message Sent',
    doorOpen: 'Buddy Online',
    doorClose: 'Buddy Offline',
    error: 'Error',
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-aim-bg-secondary border border-aim-border rounded-[--radius-lg] w-[480px] max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-aim-border">
          <h2 className="text-lg font-bold text-aim-text-primary">Sounds & Notifications</h2>
          <button className="p-1 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Sound Settings */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-aim-text-primary">
                {store.soundsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} className="text-aim-text-muted" />}
                <h3 className="font-semibold">Sounds</h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={store.soundsEnabled}
                  onChange={(e) => store.setSoundsEnabled(e.target.checked)}
                  className="accent-[var(--color-aim-accent)]"
                />
                <span className="text-sm text-aim-text-muted">Enable</span>
              </label>
            </div>

            {store.soundsEnabled && (
              <>
                {/* Volume slider */}
                <div className="mb-4">
                  <label className="text-sm text-aim-text-muted block mb-1">
                    Volume: {Math.round(store.globalVolume * 100)}%
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(store.globalVolume * 100)}
                    onChange={(e) => store.setGlobalVolume(parseInt(e.target.value) / 100)}
                    className="w-full accent-[var(--color-aim-accent)]"
                  />
                </div>

                {/* Per-event sound selection */}
                <div className="space-y-2">
                  {(Object.keys(store.eventSounds) as Array<keyof typeof store.eventSounds>).map((event) => (
                    <div key={event} className="flex items-center gap-2">
                      <span className="text-sm text-aim-text-secondary w-36">{eventLabels[event]}</span>
                      <select
                        value={store.eventSounds[event]}
                        onChange={(e) => store.setEventSound(event, e.target.value as SoundName | 'none')}
                        className="flex-1 bg-aim-bg-input border border-aim-border rounded-[--radius-sm] px-2 py-1 text-sm text-aim-text-primary"
                      >
                        {soundOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {store.eventSounds[event] !== 'none' && (
                        <button
                          className="p-1 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent"
                          onClick={() => previewSound(store.eventSounds[event] as SoundName, store.globalVolume)}
                          title="Preview"
                        >
                          <Play size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <hr className="border-aim-border-subtle" />

          {/* Notification Settings */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-aim-text-primary">
                {store.notificationsEnabled ? <Bell size={18} /> : <BellOff size={18} className="text-aim-text-muted" />}
                <h3 className="font-semibold">Desktop Notifications</h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={store.notificationsEnabled}
                  onChange={(e) => store.setNotificationsEnabled(e.target.checked)}
                  className="accent-[var(--color-aim-accent)]"
                />
                <span className="text-sm text-aim-text-muted">Enable</span>
              </label>
            </div>

            {store.notificationsEnabled && (
              <div className="space-y-3">
                {notifPermission !== 'granted' && (
                  <div className="bg-aim-accent-subtle rounded-[--radius-md] p-3 text-sm">
                    <p className="text-aim-text-secondary mb-2">
                      Browser notification permission: <strong className="text-aim-accent">{notifPermission}</strong>
                    </p>
                    <button
                      onClick={handleRequestPermission}
                      className="bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse px-3 py-1 rounded-[--radius-sm] text-sm"
                    >
                      Grant Permission
                    </button>
                  </div>
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={store.notifyOnlyWhenUnfocused}
                    onChange={(e) => store.setNotifyOnlyWhenUnfocused(e.target.checked)}
                    className="accent-[var(--color-aim-accent)]"
                  />
                  <span className="text-sm text-aim-text-secondary">Only when window is unfocused</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={store.notificationPreview}
                    onChange={(e) => store.setNotificationPreview(e.target.checked)}
                    className="accent-[var(--color-aim-accent)]"
                  />
                  <span className="text-sm text-aim-text-secondary">Show message preview in notification</span>
                </label>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
