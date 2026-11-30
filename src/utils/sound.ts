// Clean-room Web Audio API tactile mechanical key-click synthesizer (zero external assets)

let audioCtx: AudioContext | null = null;

export function playKeyClick(variant: 'normal' | 'accent' | 'control' = 'normal'): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Short tactile snap frequencies
    const freq = variant === 'accent' ? 520 : variant === 'control' ? 680 : 610;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.022);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.026);
  } catch {
    // Gracefully ignore in headless / restricted environments
  }
}

export function triggerHaptic(variant: 'normal' | 'accent' | 'control' = 'normal'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    const ms = variant === 'accent' ? 12 : variant === 'control' ? 6 : 8;
    navigator.vibrate(ms);
  } catch {
    // Gracefully ignore when vibration is blocked by browser policy
  }
}
