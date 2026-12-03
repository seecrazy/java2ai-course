/* ============================================================
   stage.js — 舞台:SVG 场景管理 + 可暂停的动画原语

   同步约定(与 timeline.js 配合):
   - 组件外层 g[data-id] 用 transform 定位;内层 g.fxi 承担
     hid / fx-* 类,避免 CSS 动画覆盖定位 transform。
   - reveal()/hide() 操作 [data-id] 的 .fxi 子层。
   - 所有 JS 动画(tween)与延时(after)统一登记,支持
     pause / resume / settle(快进到终态)。
   - instant 模式:seek 重建时所有效果立即到达终态。
   ============================================================ */
(function () {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const J2A = window.J2A;
const FX_CLASSES = ['fx-pop', 'fx-fade', 'fx-drop', 'fx-slide-l', 'fx-slide-r', 'fx-grow'];
const now = () => performance.now();

/* ---------- 可暂停补间 ----------
   rAF 主驱动 + setInterval 看门狗:rAF 在被遮挡/后台的
   渲染器里会停摆,看门狗保证时间仍然推进。tick 只依赖
   performance.now() 差值,重复触发无害。 ---------- */
class Tween {
  constructor(stage, opt) {
    this.st = stage;
    this.dur = Math.max(16, opt.dur || 600);
    this.ease = opt.ease || (t => t);
    this.update = opt.update;
    this.done = opt.done;
    this.elapsed = 0;
    this.last = now();
    this.finished = false;
    stage.tweens.add(this);
    this._raf = requestAnimationFrame(this._frame);
    this._iv = setInterval(() => this._tick(performance.now()), 200);
  }
  _frame = () => {
    if (this.finished) return;
    this._tick(performance.now());
    this._raf = requestAnimationFrame(this._frame);
  };
  _tick(t) {
    if (!this.st.pausedFlag) this.elapsed += t - this.last;
    this.last = t;
    const k = Math.min(1, this.elapsed / this.dur);
    if (this.update) this.update(this.ease(k));
    if (k >= 1) this.finish();
  }
  _sync() { this.last = now(); }
  _halt() {
    cancelAnimationFrame(this._raf);
    clearInterval(this._iv);
  }
  finish() {
    if (this.finished) return;
    this.finished = true;
    this._halt();
    if (this.update) this.update(1);
    if (this.done) this.done();
    this.st.tweens.delete(this);
  }
  cancel() {
    if (this.finished) return;
    this.finished = true;
    this._halt();
    this.st.tweens.delete(this);
  }
}

/* ---------- 可暂停计时器 ---------- */
class PTimer {
  constructor(stage, ms, fn) {
    this.st = stage;
    this.remain = Math.max(0, ms);
    this.fn = fn;
    this.done = false;
    this.last = now();
    stage.timers.add(this);
    this._raf = requestAnimationFrame(this._frame);
    this._iv = setInterval(() => this._tick(performance.now()), 200);
  }
  _frame = () => {
    if (this.done) return;
    this._tick(performance.now());
    this._raf = requestAnimationFrame(this._frame);
  };
  _tick(t) {
    if (!this.st.pausedFlag) this.remain -= t - this.last;
    this.last = t;
    if (this.remain <= 0) {
      this.done = true;
      this._halt();
      this.st.timers.delete(this);
      this.fn();
    }
  }
  _sync() { this.last = now(); }
  _halt() {
    cancelAnimationFrame(this._raf);
    clearInterval(this._iv);
  }
  cancel() {
    if (this.done) return;
    this.done = true;
    this._halt();
    this.st.timers.delete(this);
  }
}

/* ---------- 舞台 ---------- */
class Stage {
  constructor(svg) {
    this.svg = svg;
    this.svg.classList.add('stage-svg');
    this.root = document.createElementNS(NS, 'g');
    this.root.setAttribute('class', 'stage-root');
    this.svg.appendChild(this.root);
    this.tweens = new Set();
    this.timers = new Set();
    this.pausedFlag = false;
    this.instant = false;
    this.speed = 1;
  }

  el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || this.root).appendChild(e);
    return e;
  }

  group(id, x, y, parent) {
    return this.el('g', { 'data-id': id, transform: `translate(${x || 0},${y || 0})` }, parent);
  }

  clear() {
    this.settleAll();
    while (this.root.firstChild) this.root.removeChild(this.root.firstChild);
  }

  get(id) { return this.root.querySelector(`[data-id="${id}"]`); }

  /* --- 暂停 / 恢复 --- */
  pause() {
    this.pausedFlag = true;
    this.svg.classList.add('is-paused');
  }
  resume() {
    this.pausedFlag = false;
    this.svg.classList.remove('is-paused');
    this.tweens.forEach(t => t._sync());
    this.timers.forEach(t => t._sync());
  }

  /* settle:全部补间快进到终态(保持画面确定性);计时器直接取消 */
  settleAll() {
    Array.from(this.tweens).forEach(t => t.finish());
    Array.from(this.timers).forEach(t => t.cancel());
  }

  /* 彻底销毁:取消(不触发回调)所有补间/计时器,含 rAF 与看门狗 interval */
  dispose() {
    Array.from(this.tweens).forEach(t => t.cancel());
    Array.from(this.timers).forEach(t => t.cancel());
    this.tweens.clear();
    this.timers.clear();
  }

  /* --- 延时 / 补间(instant 模式下立即执行) --- */
  after(ms, fn) {
    if (this.instant) { fn(); return { cancel() {}, finish() {} }; }
    return new PTimer(this, ms / this.speed, fn);
  }
  tween(opt) {
    if (this.instant) {
      if (opt.update) opt.update(1);
      if (opt.done) opt.done();
      return { cancel() {}, finish() {} };
    }
    return new Tween(this, { ...opt, dur: (opt.dur || 600) / this.speed });
  }
  wait(ms) { return new Promise(r => this.after(ms, r)); }

  /* --- 显隐 --- */
  _target(idOrEl) {
    const e = typeof idOrEl === 'string' ? this.get(idOrEl) : idOrEl;
    if (!e) return null;
    const inner = e.classList && e.classList.contains('fxi') ? e : e.querySelector(':scope > .fxi');
    return inner || e;
  }
  reveal(idOrEl, fx = 'pop', opt = {}) {
    const t = this._target(idOrEl);
    if (!t) return;
    t.classList.remove('hid');
    if (this.instant) return;
    const again = opt.again || !t.dataset.revealed;
    if (!again) return;
    t.dataset.revealed = '1';
    t.classList.remove(...FX_CLASSES);
    void t.getBoundingClientRect(); /* 强制 reflow,重启动画 */
    t.classList.add('fx-' + fx);
  }
  hide(idOrEl) {
    const t = this._target(idOrEl);
    if (!t) return;
    t.classList.remove(...FX_CLASSES, 'fx-wiggle', 'fx-float', 'fx-bob', 'fx-blink', 'fx-spin');
    t.classList.add('hid');
    delete t.dataset.revealed;
  }
  cls(idOrEl, ...names) {
    const t = this._target(idOrEl);
    if (t) names.forEach(n => t.classList.add(n));
  }
  uncls(idOrEl, ...names) {
    const t = this._target(idOrEl);
    if (t) names.forEach(n => t.classList.remove(n));
  }

  /* --- 路径描画(需 pathLength=1) --- */
  draw(idOrEl, opt = {}) {
    const e = typeof idOrEl === 'string' ? this.get(idOrEl) : idOrEl;
    if (!e) return;
    e.setAttribute('pathLength', '1');
    e.style.strokeDasharray = '1';
    if (this.instant) {
      e.style.strokeDashoffset = '0';
      return;
    }
    e.classList.remove('fx-drawline');
    void e.getBoundingClientRect();
    e.classList.add('fx-drawline');
    e.style.animationDuration = ((opt.dur || 900) / this.speed) + 'ms';
  }

  /* --- 打字机(SVG text) --- */
  typewrite(idOrEl, text, opt = {}) {
    const e = typeof idOrEl === 'string' ? this.get(idOrEl) : idOrEl;
    if (!e) return;
    if (this.instant) { e.textContent = text; return; }
    const chars = Array.from(text);
    const cps = opt.cps || 16;
    const tick = opt.tick !== false;
    this.tween({
      dur: (chars.length / cps) * 1000,
      update: k => {
        const n = Math.round(k * chars.length);
        const s = chars.slice(0, n).join('');
        if (e.textContent !== s) {
          e.textContent = s;
          if (tick && Math.random() < 0.5) J2A.fx.tick();
        }
      },
    });
  }

  /* --- 数字滚动 --- */
  count(idOrEl, from, to, opt = {}) {
    const e = typeof idOrEl === 'string' ? this.get(idOrEl) : idOrEl;
    if (!e) return;
    const fmt = opt.fmt || (v => String(Math.round(v)));
    const set = v => { e.textContent = fmt(v); };
    if (this.instant) { set(to); return; }
    set(from);
    this.tween({
      dur: opt.dur || 1200,
      ease: t => 1 - Math.pow(1 - t, 3),
      update: k => set(from + (to - from) * k),
    });
  }
}

/* 常用缓动 */
J2A.ease = {
  linear: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  outBack: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  inOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
};

J2A.Stage = Stage;
})();
