/* ============================================================
   fx.js — WebAudio 合成音效(零音频文件)
   粉笔沙沙 / 叮(敲黑板) / 嗖(转场) / 啵(弹出)
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;

const fx = {
  ctx: null,
  master: null,
  enabled: true,
  _sup: 0, /* 静音计数:>0 时抑制所有合成音效(如 seek 的 instant 重建) */

  suppress(on) { this._sup = Math.max(0, this._sup + (on ? 1 : -1)); },
  _ok() { return this.enabled && this._sup === 0; },

  _ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },

  _env(gainNode, t0, a, peak, d) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(peak, t0 + a);
    g.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  },

  /* 叮:敲黑板 / 重点 */
  ding() {
    if (!this._ok() || !this._ensure()) return;
    const c = this.ctx, t = c.currentTime;
    [1318.5, 1975.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      this._env(g, t, 0.004, i ? 0.35 : 0.7, 0.9);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 1.1);
    });
  },

  /* 啵:元素弹出 */
  pop() {
    if (!this._ok() || !this._ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.09);
    this._env(g, t, 0.005, 0.55, 0.14);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.2);
  },

  /* 嗖:转场 / 滑入 */
  whoosh() {
    if (!this._ok() || !this._ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.32);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(500, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.28);
    const g = c.createGain();
    this._env(g, t, 0.03, 0.5, 0.3);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(t);
  },

  /* 沙沙:粉笔写字 */
  chalk() {
    if (!this._ok() || !this._ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.14);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
    const g = c.createGain(); g.gain.value = 0.24;
    src.connect(hp); hp.connect(g); g.connect(this.master);
    src.start(t);
  },

  /* 嗒:轻点 */
  tick() {
    if (!this._ok() || !this._ensure()) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = 900;
    this._env(g, t, 0.002, 0.4, 0.07);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.1);
  },
};

J2A.fx = fx;
})();
