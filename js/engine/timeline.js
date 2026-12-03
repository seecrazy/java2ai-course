/* ============================================================
   timeline.js — 时间线:beat 调度器(字幕 / 音频 / 动画同步)

   - 剧集 = scenes[];scene = { setup(stage), beats[] }
     加载时拍平为 beats[],并记 sceneIndex / beatInScene。
   - 播放:逐 beat 显示字幕 → 跑 anim → 播旁白,旁白结束推进。
   - 暂停:narr 句柄 + stage.pause()(含 CSS 动画 / 补间 / 计时器)。
   - seek:重建所在 scene,之前的 beat 以 instant 模式快进到终态。
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const GAP_MS = 320; /* beat 之间的呼吸 */

class Timeline {
  constructor(opts) {
    this.stage = opts.stage;
    this.narr = opts.narr;
    this.onSubtitle = opts.onSubtitle || function () {};
    this.onUpdate = opts.onUpdate || function () {};
    this.onEnd = opts.onEnd || function () {};

    this.ep = null;
    this.beats = [];
    this.sceneStarts = [];
    this.idx = -1;
    this.state = 'idle'; /* idle | playing | paused | ended */
    this._handle = null;
    this._pendingAdvance = null;
    this._destroyed = false;
  }

  load(ep) {
    this.stop();
    this.ep = ep;
    this.beats = [];
    this.sceneStarts = [];
    ep.scenes.forEach((sc, si) => {
      this.sceneStarts.push(this.beats.length);
      sc._index = si;
      sc.beats.forEach((b, bi) => {
        this.beats.push({ ...b, sceneIndex: si, beatInScene: bi });
      });
    });
    this.idx = 0;
    this.state = 'idle';
  }

  /* ---------- 对外控制 ---------- */
  play() {
    if (this._destroyed) return;
    if (this.state === 'playing') return;
    if (this.state === 'ended') { this.seek(0); }
    if (this.state === 'paused') {
      this.state = 'playing';
      this.stage.resume();
      if (this._handle) this._handle.resume();
      else if (this._pendingAdvance !== null) {
        const i = this._pendingAdvance; this._pendingAdvance = null;
        this._gapThen(i);
      } else {
        /* seek 后无可恢复句柄:从当前段直接续播(画面已由 seek 重建) */
        this._runBeat(this.idx, { skipAnim: true });
      }
      return;
    }
    /* idle / seek 后起步 */
    this.state = 'playing';
    this.stage.resume();
    this._runBeat(this.idx);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.stage.pause();
    if (this._handle) this._handle.pause();
    this.onUpdate();
  }

  toggle() { this.state === 'playing' ? this.pause() : this.play(); }

  stop() {
    this.narr.stop();
    this._handle = null;
    this._pendingAdvance = null;
    this.stage.pause();
    this.state = 'idle';
  }

  seek(i) {
    i = Math.max(0, Math.min(this.beats.length - 1, i));
    const wasPlaying = this.state === 'playing';
    this.narr.stop();
    this._handle = null;
    this._pendingAdvance = null;
    this.stage.settleAll();

    const si = this.beats[i].sceneIndex;
    const start = this.sceneStarts[si];
    /* 重建:scene 基础 + 到 i 为止的 beat 全部 instant 到终态(instant 期间静音合成音效) */
    const fx = J2A.fx;
    if (fx && fx.suppress) fx.suppress(true);
    try {
      this.stage.instant = true;
      this.stage.clear();
      this.ep.scenes[si].setup(this.stage);
      for (let j = start; j <= i; j++) {
        const b = this.beats[j];
        if (b.anim) { try { b.anim(this.stage, this); } catch (e) { console.error('seek anim error', this.ep.id, j, e); } }
      }
    } finally {
      this.stage.instant = false;
      if (fx && fx.suppress) fx.suppress(false);
    }

    this.idx = i;
    this._showSub(i);
    this.onUpdate();
    if (wasPlaying) {
      this.state = 'playing';
      this.stage.resume();
      this._runBeat(i, { skipAnim: true });
    } else {
      this.state = this.state === 'ended' ? 'paused' : (this.state === 'idle' ? 'idle' : 'paused');
      if (this.state === 'idle') this.state = 'idle';
    }
  }

  next() { this.seek(this.idx + 1); }
  prev() { this.seek(this.idx - 1); }

  /* 从头重看:清场回到 idle,再播可重跑第一段入场动画 */
  restart() {
    this.stop();
    this.idx = 0;
    this.state = 'idle';
    this.play();
  }

  setSpeed(v) {
    this.narr.speed = v;
    this.stage.speed = v;
    if (this._handle && this._handle.audio) this._handle.audio.playbackRate = v;
  }

  progress() {
    if (!this.beats.length) return { idx: 0, total: 0, inBeat: 0 };
    let inBeat = 0;
    if (this._handle) {
      if (this._handle.audio && this._handle.audio.duration) {
        inBeat = this._handle.audio.currentTime / this._handle.audio.duration;
      } else if (this._handle.progress) {
        inBeat = this._handle.progress(); /* 静音估时句柄 */
      }
    }
    return { idx: this.idx, total: this.beats.length, inBeat: Math.min(1, inBeat || 0) };
  }

  destroy() {
    this._destroyed = true;
    this.stop();
  }

  /* ---------- 内部 ---------- */
  _showSub(i) {
    const b = this.beats[i];
    this.onSubtitle(b ? b.text : '', b ? b.voice : null);
  }

  _runBeat(i, opt = {}) {
    if (this._destroyed || this.state !== 'playing') return;
    const b = this.beats[i];
    if (!b) { this._finish(); return; }
    this.idx = i;
    J2A.progress.savePos(this.ep.id, i);

    if (b.beatInScene === 0 && !opt.skipAnim) {
      this.stage.settleAll();
      this.stage.clear();
      this.ep.scenes[b.sceneIndex].setup(this.stage);
    } else if (!opt.skipAnim) {
      this.stage.settleAll();
    }

    this._showSub(i);
    this.onUpdate();

    if (b.anim && !opt.skipAnim) {
      try { b.anim(this.stage, this); } catch (e) { console.error('beat anim error', this.ep.id, i, e); }
    }

    this.narr.preload(i + 1);
    const handle = this.narr.play(i, b.text, this.stage);
    this._handle = handle;
    handle.promise.then(() => {
      /* 句柄已被 seek/新 beat 替换时不碰它 */
      if (this._destroyed || this.idx !== i || this._handle !== handle) return;
      this._handle = null;
      if (this.state !== 'playing') { this._pendingAdvance = i; return; }
      this._gapThen(i);
    });
  }

  _gapThen(i) {
    this.stage.after(GAP_MS, () => {
      if (this._destroyed || this.state !== 'playing' || this.idx !== i) return;
      if (i + 1 >= this.beats.length) this._finish();
      else this._runBeat(i + 1);
    });
  }

  _finish() {
    this.state = 'ended';
    J2A.progress.markDone(this.ep.id);
    J2A.progress.savePos(this.ep.id, 0); /* 看完清除断点,再看一遍从头上开始 */
    this.onSubtitle('', null);
    this.onUpdate();
    this.onEnd();
  }
}

J2A.Timeline = Timeline;
})();
