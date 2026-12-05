let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export interface SpeakCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
}

type TtsErrorListener = (message: string | null) => void;

const MAX_CLIENT_CACHE = 100;
const clientAudioCache = new Map<string, string>();
const inFlightFetches = new Map<string, Promise<string>>();
const ttsErrorListeners = new Set<TtsErrorListener>();

let currentAudio: HTMLAudioElement | null = null;
let activeEndCallback: (() => void) | null = null;
let playbackGeneration = 0;

function notifyTtsError(message: string | null): void {
  ttsErrorListeners.forEach((listener) => listener(message));
}

export function subscribeTtsError(listener: TtsErrorListener): () => void {
  ttsErrorListeners.add(listener);
  return () => {
    ttsErrorListeners.delete(listener);
  };
}

export function clearTtsError(): void {
  notifyTtsError(null);
}

function cacheAudioUrl(key: string, url: string): void {
  if (clientAudioCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = clientAudioCache.get(oldestKey);
      if (oldestUrl) {
        URL.revokeObjectURL(oldestUrl);
      }
      clientAudioCache.delete(oldestKey);
    }
  }
  clientAudioCache.set(key, url);
}

function base64ToObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

async function fetchGeminiTtsUrl(text: string): Promise<string> {
  const cached = clientAudioCache.get(text);
  if (cached) return cached;

  const existing = inFlightFetches.get(text);
  if (existing) return existing;

  const fetchPromise = (async () => {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!response.ok || !data.audioBase64) {
      throw new Error(
        data.error || `Voice-over request failed (${response.status}).`
      );
    }

    const url = base64ToObjectUrl(
      data.audioBase64,
      data.mimeType || 'audio/wav'
    );
    cacheAudioUrl(text, url);
    notifyTtsError(null);
    return url;
  })();

  inFlightFetches.set(text, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inFlightFetches.delete(text);
  }
}

export function stopSpeaking(): void {
  playbackGeneration += 1;

  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }

  if (activeEndCallback) {
    const endCb = activeEndCallback;
    activeEndCallback = null;
    endCb();
  }
}

function playAudioUrl(
  url: string,
  generation: number,
  callbacks?: SpeakCallbacks
): void {
  if (generation !== playbackGeneration) {
    return;
  }

  const audio = new Audio(url);
  audio.playbackRate = 1.0;
  currentAudio = audio;

  const finish = () => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
    if (generation === playbackGeneration && activeEndCallback) {
      const endCb = activeEndCallback;
      activeEndCallback = null;
      endCb();
    }
  };

  audio.onended = finish;
  audio.onerror = () => {
    notifyTtsError('Unable to play voice-over audio on this device.');
    finish();
  };

  callbacks?.onStart?.();
  audio.play().catch((err: unknown) => {
    // Autoplay restrictions before user gesture should fail silently without alarm banner
    const isAutoplayBlocked =
      err instanceof DOMException && err.name === 'NotAllowedError';
    if (!isAutoplayBlocked) {
      notifyTtsError('Unable to start voice-over playback.');
    }
    finish();
  });
}

export function speakText(text: string, callbacks?: SpeakCallbacks): void {
  if (typeof window === 'undefined') {
    callbacks?.onEnd?.();
    return;
  }

  const normalized = text.trim();
  if (!normalized) {
    callbacks?.onEnd?.();
    return;
  }

  stopSpeaking();
  const myGeneration = playbackGeneration;

  activeEndCallback = () => {
    callbacks?.onEnd?.();
  };

  const cachedUrl = clientAudioCache.get(normalized);
  if (cachedUrl) {
    playAudioUrl(cachedUrl, myGeneration, callbacks);
    return;
  }

  callbacks?.onLoading?.();
  fetchGeminiTtsUrl(normalized)
    .then((url) => {
      playAudioUrl(url, myGeneration, callbacks);
    })
    .catch((err: unknown) => {
      if (myGeneration !== playbackGeneration) return;
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load natural voice-over audio.';
      notifyTtsError(msg);
      if (activeEndCallback) {
        const endCb = activeEndCallback;
        activeEndCallback = null;
        endCb();
      }
    });
}

export function playCorrectSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);

    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.3);
  });
}

export function playWrongSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [240, 196];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.11);

    gain.gain.setValueAtTime(0.001, now + idx * 0.11);
    gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.11);
    osc.stop(now + idx * 0.11 + 0.2);
  });
}

export function playStampSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Tactile stamp thud
  const thudOsc = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thudOsc.type = 'sine';
  thudOsc.frequency.setValueAtTime(170, now);
  thudOsc.frequency.exponentialRampToValueAtTime(52, now + 0.12);
  thudGain.gain.setValueAtTime(0.28, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  thudOsc.connect(thudGain);
  thudGain.connect(ctx.destination);
  thudOsc.start(now);
  thudOsc.stop(now + 0.16);

  // Bright unlock sparkle
  const sparkleNotes = [587.33, 880, 1174.66];
  sparkleNotes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + 0.08 + idx * 0.065;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.26);
  });
}

export function playFanfareSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const sequence = [
    { freq: 523.25, time: 0, dur: 0.15 },
    { freq: 659.25, time: 0.12, dur: 0.15 },
    { freq: 783.99, time: 0.24, dur: 0.15 },
    { freq: 1046.5, time: 0.38, dur: 0.45 },
  ];

  sequence.forEach(({ freq, time, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + time);
    gain.gain.setValueAtTime(0.001, now + time);
    gain.gain.exponentialRampToValueAtTime(0.18, now + time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + time);
    osc.stop(now + time + dur + 0.02);
  });
}
