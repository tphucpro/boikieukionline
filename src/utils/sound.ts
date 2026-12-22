/** Tiếng chuông nhỏ tạo bằng WebAudio, không cần tệp âm thanh. */
export function chime(): void {
  try {
    const ctx = new AudioContext();
    [523.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime + i * 0.18;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1);
    });
    setTimeout(() => void ctx.close(), 1500);
  } catch { /* trình duyệt không hỗ trợ âm thanh */ }
}
