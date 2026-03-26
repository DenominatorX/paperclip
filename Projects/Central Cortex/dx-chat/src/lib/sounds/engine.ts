/**
 * DX-Chat Sound Engine
 * Synthesizes classic AIM/ICQ-inspired sounds using Web Audio API.
 * No external audio files needed — all sounds are procedurally generated.
 */

export type SoundName =
  | 'im-received'
  | 'im-sent'
  | 'door-open'
  | 'door-close'
  | 'nudge'
  | 'error';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playImReceived(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(volume * 0.4, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(880, now);
  osc1.connect(gain);
  osc1.start(now);
  osc1.stop(now + 0.15);

  const gain2 = ctx.createGain();
  gain2.connect(ctx.destination);
  gain2.gain.setValueAtTime(volume * 0.35, now + 0.12);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(1174.66, now + 0.12);
  osc2.connect(gain2);
  osc2.start(now + 0.12);
  osc2.stop(now + 0.35);
}

function playImSent(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(volume * 0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(659.25, now);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 0.1);
}

function playDoorOpen(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const t = now + i * 0.1;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(volume * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 0.2);
  });
}

function playDoorClose(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  const notes = [783.99, 659.25, 523.25];
  notes.forEach((freq, i) => {
    const t = now + i * 0.1;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(volume * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 0.2);
  });
}

function playNudge(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  for (let i = 0; i < 4; i++) {
    const t = now + i * 0.08;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(volume * 0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(i % 2 === 0 ? 300 : 400, t);
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}

function playError(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(volume * 0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(330, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + 0.3);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 0.35);
}

const players: Record<SoundName, (ctx: AudioContext, vol: number) => void> = {
  'im-received': playImReceived,
  'im-sent': playImSent,
  'door-open': playDoorOpen,
  'door-close': playDoorClose,
  'nudge': playNudge,
  'error': playError,
};

export function playSound(name: SoundName, volume = 0.5): void {
  try {
    const ctx = getContext();
    const player = players[name];
    if (player) player(ctx, Math.max(0, Math.min(1, volume)));
  } catch {
    // Silently fail — audio not critical
  }
}

export function previewSound(name: SoundName, volume = 0.5): void {
  playSound(name, volume);
}

export const SOUND_LABELS: Record<SoundName, string> = {
  'im-received': 'Message Received',
  'im-sent': 'Message Sent',
  'door-open': 'Buddy Online',
  'door-close': 'Buddy Offline',
  'nudge': 'Nudge',
  'error': 'Error',
};

export const ALL_SOUNDS: SoundName[] = Object.keys(players) as SoundName[];
