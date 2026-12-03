/* ============================================================
   audio.js — 旁白音频(逐 beat 一个 MP3)
   - 有文件:HTMLAudio 播放,promise 于 ended/error 时兑现
   - 无文件:用舞台的可暂停计时器按字数估时(静音字幕模式)
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;

function pad2(n) { return String(n + 1).padStart(2, '0'); }
function estimateMs(text) {
  /* 中文语速约 4.5 字/秒,标点略停顿 */
  const chars = Array.from(text).length;
  const punct = (text.match(/[,。;:?!、——…]/g) || []).length;
  return Math.min(15000, Math.max(1800, chars * 225 + punct * 260));
}

class Narration {
  constructor(base) {
    this.base = base;          /* 例:audio/ep01 */
    this.speed = 1;
    this.available = null;     /* null=未探测 */
    this.manifest = null;      /* {beats:[{ms}]} */
    this._cache = {};
    this._cur = null;
  }

  async probe() {
    if (this.available !== null) return this.available;
    try {
      const r = await fetch(this.base + '/manifest.json', { cache: 'no-store' });
      if (r.ok) {
        const m = await r.json();
        if (m && Array.isArray(m.beats) && m.beats.length) {
          this.manifest = m;
          this.available = true;
          return true;
        }
      }
    } catch (e) { /* file:// 或网络失败,继续探测音频本体 */ }
    /* 退路:尝试直接加载第一段 */
    this.available = await new Promise(res => {
      const a = new Audio();
      let settled = false;
      const done = v => { if (!settled) { settled = true; res(v); } };
      a.addEventListener('canplaythrough', () => done(true), { once: true });
      a.addEventListener('error', () => done(false), { once: true });
      a.preload = 'metadata';
      a.src = this.base + '/b01.mp3';
      setTimeout(() => done(false), 3500);
    });
    return this.available;
  }

  beatSrc(i) { return `${this.base}/b${pad2(i)}.mp3`; }

  _get(i) {
    if (!this._cache[i]) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = this.beatSrc(i);
      this._cache[i] = a;
    }
    return this._cache[i];
  }

  preload(i) { if (this.available) this._get(i); }

  totalMs(beats) {
    if (this.manifest) {
      let s = 0;
      this.manifest.beats.forEach(b => { s += (b.ms || 0) + 280; });
      if (s > 0) return s;
    }
    return beats.reduce((s, b) => s + estimateMs(b.text) + 280, 0);
  }
  beatMs(i, text) {
    if (this.manifest && this.manifest.beats[i] && this.manifest.beats[i].ms) return this.manifest.beats[i].ms;
    return estimateMs(text);
  }

  stop() {
    if (this._cur) {
      this._cur.stopped = true;
      if (this._cur.audio) { this._cur.audio.pause(); }
      if (this._cur.timer) this._cur.timer.cancel();
      this._cur = null;
    }
  }

  /* 播放第 i 段;返回可暂停句柄 */
  play(i, text, stage) {
    this.stop();
    const speed = this.speed;
    const useFile = this.available;

    /* 估时句柄:带 pause 感知的进度,供进度条使用 */
    const timerProgress = () => {
      const dur = estimateMs(text) / speed;
      let elapsed = 0;
      let last = performance.now();
      let pausedAt = null;
      return {
        handle: {
          progress: () => Math.min(1, (pausedAt !== null ? elapsed : elapsed + (performance.now() - last)) / dur),
          _onPause() { if (pausedAt === null) { elapsed += performance.now() - last; pausedAt = performance.now(); } },
          _onResume() { if (pausedAt !== null) { last = performance.now(); pausedAt = null; } },
        },
      };
    };

    if (useFile) {
      const audio = this._get(i);
      audio.playbackRate = speed;
      const handle = { audio, kind: 'audio', stopped: false };
      handle.promise = new Promise(resolve => {
        handle._resolve = resolve;
        audio.onended = () => { if (!handle.stopped) resolve('ended'); };
        audio.onerror = () => { if (!handle.stopped) resolve('error'); };
        audio.currentTime = 0;
        audio.play().catch(() => {
          /* 自动播放被拦截:降级为估时静音 */
          handle.kind = 'timer';
          handle.audio = null;
          const tp = timerProgress();
          Object.assign(handle, tp.handle);
          handle.timer = stage.after(estimateMs(text) / speed, () => resolve('fallback'));
        });
      });
      handle.pause = () => { audio.pause(); handle._onPause && handle._onPause(); };
      handle.resume = () => { audio.play().catch(() => {}); handle._onResume && handle._onResume(); };
      this._cur = handle;
      return handle;
    }

    /* 静音字幕模式:舞台可暂停计时器 */
    const handle = { kind: 'timer', stopped: false };
    const tp = timerProgress();
    Object.assign(handle, tp.handle);
    handle.promise = new Promise(resolve => {
      handle._resolve = resolve;
      handle.timer = stage.after(estimateMs(text) / speed, () => resolve('silent'));
    });
    handle.pause = () => { handle._onPause(); }; /* 计时器随 stage.pause 暂停 */
    handle.resume = () => { handle._onResume(); };
    this._cur = handle;
    return handle;
  }
}

J2A.Narration = Narration;
J2A.estimateMs = estimateMs;
})();
