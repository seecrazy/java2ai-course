/* ============================================================
   vocab.js — 手绘 SVG 视觉词汇表(所有剧集共享的组件库)

   约定:
   - 每个组件 = 外层 g[data-id][transform=translate(x,y)] + 内层 g.fxi.hid
     (内容用局部坐标,左上角 (0,0));需要显现时 stage.reveal(id, fx)。
   - 线条统一 stroke-linecap/linejoin: round,营造手绘感。
   - 抖动形状用带种子的伪随机,保证 seek 重建时画面一致。
   ============================================================ */
(function () {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const XH = 'http://www.w3.org/1999/xhtml';
const J2A = window.J2A;
const INK = '#3b3a35';

/* ---------- 种子随机 ---------- */
function seeded(seed) {
  let h = 2166136261;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/* 闭合抖动多边形路径 */
function roughClosed(pts, seed, jit) {
  const rnd = seeded(seed);
  const p = pts.map(([x, y]) => [x + (rnd() - 0.5) * 2 * jit, y + (rnd() - 0.5) * 2 * jit]);
  return 'M' + p.map(pt => pt[0].toFixed(1) + ' ' + pt[1].toFixed(1)).join(' L ') + ' Z';
}
/* 矩形边框采样点 */
function rectPts(w, h, step) {
  step = step || 46;
  const pts = [];
  for (let x = 0; x < w; x += step) pts.push([x, 0]);
  pts.push([w, 0]);
  for (let y = 0; y < h; y += step) pts.push([w, y]);
  pts.push([w, h]);
  for (let x = w; x > 0; x -= step) pts.push([x, h]);
  pts.push([0, h]);
  for (let y = h; y > 0; y -= step) pts.push([0, y]);
  return pts;
}
/* 椭圆采样点 */
function ellipsePts(rx, ry, n, cx, cy) {
  cx = cx || 0; cy = cy || 0;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
/* 平滑开放路径(过点二次贝塞尔) */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0]} ${pts[i][1]} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last[0]} ${last[1]}`;
  return d;
}

const V = {
  seeded, roughClosed, rectPts, ellipsePts, smoothPath, INK,

  el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  },
  html(tag, cls, parent) {
    const e = document.createElementNS(XH, tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  },
  /* 统一入口:外层 g + 内层 .fxi.hid */
  shell(stage, id, x, y, extra) {
    const g = stage.el('g', { 'data-id': id, transform: `translate(${x || 0},${y || 0})` });
    if (extra) for (const k in extra) g.setAttribute(k, extra[k]);
    const fxi = stage.el('g', { class: 'fxi hid' }, g);
    return { g, fxi };
  },
  text(parent, x, y, str, opt = {}) {
    const t = V.el('text', {
      x, y,
      'text-anchor': opt.anchor || 'middle',
      'font-size': opt.size || 16,
      fill: opt.color || INK,
      ...(opt.weight ? { 'font-weight': opt.weight } : {}),
      ...(opt.rotate ? { transform: `rotate(${opt.rotate} ${x} ${y})` } : {}),
      ...(opt.mono ? { 'font-family': 'var(--font-mono)' } : {}),
    }, parent);
    t.textContent = str;
    return t;
  },

  /* ---------- 基础形状 ---------- */
  label(stage, id, o) {
    const { fxi } = V.shell(stage, id, o.x, o.y);
    V.text(fxi, 0, 0, o.text, { size: o.size || 17, color: o.color, weight: o.weight, anchor: o.anchor, rotate: o.rotate, mono: o.mono });
    return fxi;
  },
  blob(stage, id, o) { /* 手绘椭圆/圆 */
    const { fxi } = V.shell(stage, id, o.x, o.y);
    const d = roughClosed(ellipsePts(o.rx, o.ry, o.n || 14), id, o.jit === undefined ? 3 : o.jit);
    V.el('path', { d, fill: o.fill || 'none', stroke: o.stroke || INK, 'stroke-width': o.width || 3 }, fxi);
    return fxi;
  },
  roughRect(stage, id, o) { /* 手绘矩形 */
    const { fxi } = V.shell(stage, id, o.x, o.y);
    const d = roughClosed(rectPts(o.w, o.h, o.step), id, o.jit === undefined ? 2.2 : o.jit);
    V.el('path', { d, fill: o.fill || 'none', stroke: o.stroke || INK, 'stroke-width': o.width || 3 }, fxi);
    return fxi;
  },
  path(stage, id, o) { /* 开放平滑路径 */
    const { fxi } = V.shell(stage, id, o.x || 0, o.y || 0);
    const d = o.d || smoothPath(o.pts);
    const p = V.el('path', {
      d, fill: 'none', stroke: o.color || INK,
      'stroke-width': o.width || 3,
      ...(o.dash ? { 'stroke-dasharray': o.dash } : {}),
    }, fxi);
    if (o.draw) p.setAttribute('pathLength', '1');
    return p;
  },
  arrow(stage, id, o) { /* 手绘箭头:三次贝塞尔 + 手画箭头头 */
    const { fxi } = V.shell(stage, id, o.x1, o.y1);
    const dx = o.x2 - o.x1, dy = o.y2 - o.y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len; /* 法线 */
    const c = o.curve === undefined ? 0.16 : o.curve;
    const c1x = o.x1 + dx * 0.3 + nx * len * c, c1y = o.y1 + dy * 0.3 + ny * len * c;
    const c2x = o.x2 - dx * 0.3 + nx * len * c, c2y = o.y2 - dy * 0.3 + ny * len * c;
    const p = V.el('path', {
      d: `M${o.x1} ${o.y1} C${c1x} ${c1y} ${c2x} ${c2y} ${o.x2} ${o.y2}`,
      fill: 'none', stroke: o.color || INK, 'stroke-width': o.width || 3,
      ...(o.dash ? { 'stroke-dasharray': o.dash } : {}),
    }, fxi);
    if (o.draw) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; }
    /* 箭头头:终点切线方向 */
    const ang = Math.atan2(o.y2 - c2y, o.x2 - c2x) * 180 / Math.PI;
    const hs = o.head || 1;
    V.el('path', {
      d: 'M0 0 L-12 -5.5 L-9.5 0 L-12 5.5 Z',
      fill: o.color || INK, stroke: o.color || INK, 'stroke-width': 1.5,
      transform: `translate(${o.x2} ${o.y2}) rotate(${ang}) scale(${hs})`,
    }, fxi);
    return fxi;
  },

  /* ---------- 药丸芯片(词块 / 产品标签) ---------- */
  chip(stage, id, o) {
    const { fxi } = V.shell(stage, id, o.x, o.y);
    if (o.rotate) fxi.setAttribute('transform', `rotate(${o.rotate})`);
    V.el('rect', {
      x: 0, y: 0, width: o.w, height: o.h, rx: Math.min(14, o.h / 2),
      fill: o.bg || '#fffdf6', stroke: o.stroke || INK, 'stroke-width': 2.6,
    }, fxi);
    V.text(fxi, o.w / 2, o.h / 2 + (o.size || 15) * 0.36, o.text, {
      size: o.size || 15, color: o.color, weight: o.weight || 600,
    });
    return fxi;
  },

  /* ---------- 卡片类(foreignObject) ---------- */
  _fo(stage, id, x, y, w, h) {
    const { g, fxi } = V.shell(stage, id, x, y);
    const fo = V.el('foreignObject', { x: 0, y: 0, width: w, height: h }, fxi);
    const div = V.html('div', 'fo', fo);
    return { g, fxi, fo, div };
  },
  note(stage, id, o) { /* 便利贴 */
    const { fxi, div } = V._fo(stage, id, o.x, o.y, o.w, o.h);
    const note = V.html('div', 'note ' + (o.color || ''), div);
    if (o.title) { const h = V.html('h4', '', note); h.textContent = o.title; }
    (o.lines || []).forEach(s => { const p = V.html('p', '', note); p.textContent = s; });
    if (o.rotate) fxi.setAttribute('transform', `rotate(${o.rotate})`);
    return fxi;
  },
  code(stage, id, o) { /* 终端代码卡 o.lines: string | [text,class][] */
    const { fxi, div } = V._fo(stage, id, o.x, o.y, o.w, o.h);
    const card = V.html('div', 'codecard', div);
    const bar = V.html('div', 'bar', card);
    V.html('i', '', bar); V.html('i', '', bar); V.html('i', '', bar);
    const tt = V.html('span', '', bar); tt.textContent = o.title || 'Terminal';
    tt.style.marginLeft = '6px';
    const pre = V.html('pre', '', card);
    (o.lines || []).forEach(line => {
      if (typeof line === 'string') { pre.appendChild(document.createTextNode(line + '\n')); return; }
      line.forEach(([t, c]) => {
        const sp = V.html('span', c || '', pre);
        sp.textContent = t;
      });
      pre.appendChild(document.createTextNode('\n'));
    });
    return fxi;
  },
  bubble(stage, id, o) { /* 对话气泡 */
    const { fxi, div } = V._fo(stage, id, o.x, o.y, o.w, o.h);
    const b = V.html('div', 'bubble' + (o.q ? ' q' : ''), div);
    b.textContent = o.text;
    return fxi;
  },
  stat(stage, id, o) { /* 大数字卡。o.numId 用于 stage.count */
    const { fxi, div } = V._fo(stage, id, o.x, o.y, o.w, o.h);
    const s = V.html('div', 'statcard', div);
    const num = V.html('div', 'num', s);
    num.textContent = '0' + (o.suffix || '');
    if (o.numId) num.dataset.numId = o.numId;
    const lab = V.html('div', 'lab', s);
    lab.textContent = o.label || '';
    /* 让 count() 能按 data-id 找到数字:把 num 包一层 g 不行(HTML),改由剧集直接拿引用 */
    return { fxi, num, lab };
  },

  /* ---------- 白板 ---------- */
  board(stage, id, o) {
    const { fxi } = V.shell(stage, id, o.x, o.y);
    const d = roughClosed(rectPts(o.w, o.h), id + 'b', 2.4);
    V.el('path', { d, fill: 'none', stroke: 'rgba(59,58,53,.14)', 'stroke-width': 3, transform: 'translate(5,6)' }, fxi);
    V.el('path', { d, fill: o.fill || '#fffdf6', stroke: INK, 'stroke-width': o.width || 3.5 }, fxi);
    if (o.title) {
      V.text(fxi, o.w / 2, -12, o.title, { size: o.titleSize || 18, weight: 700, color: o.titleColor });
    }
    return fxi;
  },

  /* ---------- 吉祥物:宝豆 ---------- */
  baodou(stage, id, o) {
    const { fxi } = V.shell(stage, id, o.x, o.y, { transform: `translate(${o.x || 0},${o.y || 0}) scale(${(o.s || 1)})` });
    const mood = o.mood || 'happy';
    const body = '#7bb661', dark = '#5e9448';
    /* 影子 */
    V.el('ellipse', { cx: 0, cy: 62, rx: 34, ry: 7, fill: 'rgba(59,58,53,.12)' }, fxi);
    /* 身体 */
    const bd = roughClosed(ellipsePts(36, 45, 16), id + 'bd', 2.4);
    V.el('path', { d: bd, fill: body, stroke: INK, 'stroke-width': 3.4 }, fxi);
    /* 豆苗 */
    V.el('path', { d: 'M0 -45 Q3 -56 -3 -62', fill: 'none', stroke: dark, 'stroke-width': 3 }, fxi);
    V.el('path', { d: 'M-3 -62 Q-16 -66 -20 -58 Q-10 -54 -3 -62', fill: '#8fce74', stroke: INK, 'stroke-width': 2.4 }, fxi);
    V.el('path', { d: 'M-3 -62 Q8 -70 15 -64 Q9 -56 -3 -62', fill: '#8fce74', stroke: INK, 'stroke-width': 2.4 }, fxi);
    /* 手臂 */
    const arm = o.arm || (mood === 'teach' ? 'point' : mood === 'cheer' ? 'up' : 'wave');
    V.el('path', { d: 'M-34 6 Q-48 12 -45 24', fill: 'none', stroke: INK, 'stroke-width': 3.4 }, fxi);
    if (arm === 'wave') {
      V.el('path', { d: 'M34 6 Q48 0 46 -16', fill: 'none', stroke: INK, 'stroke-width': 3.4, class: 'arm-r' }, fxi);
      V.el('circle', { cx: 46, cy: -18, r: 5.5, fill: body, stroke: INK, 'stroke-width': 2.6, class: 'arm-r' }, fxi);
    } else if (arm === 'point') {
      V.el('path', { d: 'M34 4 Q52 -4 66 -14', fill: 'none', stroke: INK, 'stroke-width': 3.4 }, fxi);
      V.el('path', { d: 'M66 -14 L92 -30', stroke: '#a06b3a', 'stroke-width': 4, 'stroke-linecap': 'round' }, fxi);
      V.el('circle', { cx: 66, cy: -14, r: 5.5, fill: body, stroke: INK, 'stroke-width': 2.6 }, fxi);
    } else if (arm === 'up') {
      V.el('path', { d: 'M-34 4 Q-46 -8 -40 -22', fill: 'none', stroke: INK, 'stroke-width': 3.4 }, fxi);
      V.el('path', { d: 'M34 4 Q46 -8 40 -22', fill: 'none', stroke: INK, 'stroke-width': 3.4 }, fxi);
      V.el('circle', { cx: -40, cy: -24, r: 5.5, fill: body, stroke: INK, 'stroke-width': 2.6 }, fxi);
      V.el('circle', { cx: 40, cy: -24, r: 5.5, fill: body, stroke: INK, 'stroke-width': 2.6 }, fxi);
    } else {
      V.el('path', { d: 'M34 6 Q48 12 45 24', fill: 'none', stroke: INK, 'stroke-width': 3.4 }, fxi);
    }
    /* 脚 */
    V.el('ellipse', { cx: -15, cy: 47, rx: 9, ry: 5, fill: dark, stroke: INK, 'stroke-width': 2.6 }, fxi);
    V.el('ellipse', { cx: 15, cy: 47, rx: 9, ry: 5, fill: dark, stroke: INK, 'stroke-width': 2.6 }, fxi);
    /* 脸 */
    const ey = -10;
    if (mood === 'teach') { /* 圆框眼镜 */
      V.el('circle', { cx: -13, cy: ey, r: 10.5, fill: 'rgba(255,255,255,.55)', stroke: INK, 'stroke-width': 2.6 }, fxi);
      V.el('circle', { cx: 13, cy: ey, r: 10.5, fill: 'rgba(255,255,255,.55)', stroke: INK, 'stroke-width': 2.6 }, fxi);
      V.el('path', { d: 'M-2.5 -11 Q0 -14 2.5 -11', fill: 'none', stroke: INK, 'stroke-width': 2.4 }, fxi);
      V.el('circle', { cx: -13, cy: ey, r: 3.2, fill: INK }, fxi);
      V.el('circle', { cx: 13, cy: ey, r: 3.2, fill: INK }, fxi);
      V.el('path', { d: 'M-20 -22 Q-13 -26 -7 -23', fill: 'none', stroke: INK, 'stroke-width': 2.4 }, fxi);
      V.el('path', { d: 'M7 -23 Q13 -26 20 -22', fill: 'none', stroke: INK, 'stroke-width': 2.4 }, fxi);
    } else if (mood === 'happy') {
      V.el('path', { d: 'M-19 -8 Q-13 -16 -7 -8', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, fxi);
      V.el('path', { d: 'M7 -8 Q13 -16 19 -8', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, fxi);
    } else if (mood === 'wow') {
      V.el('circle', { cx: -13, cy: ey, r: 6.5, fill: '#fff', stroke: INK, 'stroke-width': 2.6 }, fxi);
      V.el('circle', { cx: 13, cy: ey, r: 6.5, fill: '#fff', stroke: INK, 'stroke-width': 2.6 }, fxi);
      V.el('circle', { cx: -13, cy: ey, r: 2.6, fill: INK }, fxi);
      V.el('circle', { cx: 13, cy: ey, r: 2.6, fill: INK }, fxi);
    } else if (mood === 'think') {
      V.el('circle', { cx: -13, cy: ey, r: 3.4, fill: INK }, fxi);
      V.el('path', { d: 'M7 -10 L19 -10', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, fxi);
    } else {
      V.el('circle', { cx: -13, cy: ey, r: 4, fill: INK }, fxi);
      V.el('circle', { cx: 13, cy: ey, r: 4, fill: INK }, fxi);
    }
    /* 腮红 */
    V.el('circle', { cx: -25, cy: 4, r: 5, fill: '#f2a29a', opacity: 0.75 }, fxi);
    V.el('circle', { cx: 25, cy: 4, r: 5, fill: '#f2a29a', opacity: 0.75 }, fxi);
    /* 嘴 */
    if (mood === 'wow') V.el('ellipse', { cx: 0, cy: 12, rx: 6, ry: 8, fill: '#7c3f39', stroke: INK, 'stroke-width': 2.4 }, fxi);
    else if (mood === 'think') V.el('path', { d: 'M-7 13 Q0 10 7 13', fill: 'none', stroke: INK, 'stroke-width': 2.8 }, fxi);
    else V.el('path', { d: 'M-10 9 Q0 19 10 9', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, fxi);
    return fxi;
  },

  /* ---------- 神经网络 ---------- */
  network(stage, id, o) {
    const { fxi } = V.shell(stage, id, o.x, o.y);
    const layers = o.layers, gapX = o.gapX || 86, r = o.r || 14;
    const totalW = (layers.length - 1) * gapX;
    const xs = layers.map((_, i) => i * gapX - totalW / 2);
    const pos = layers.map((n, li) => {
      const colH = (n - 1) * (o.gapY || 52);
      return Array.from({ length: n }, (_, i) => [xs[li], i * (o.gapY || 52) - colH / 2]);
    });
    if (o.edges !== false) {
      for (let li = 0; li < layers.length - 1; li++) {
        for (const a of pos[li]) for (const b of pos[li + 1]) {
          V.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(59,58,53,.28)', 'stroke-width': 1.6, class: `edge-${li}` }, fxi);
        }
      }
    }
    pos.forEach((col, li) => col.forEach((p, ni) => {
      V.el('circle', { cx: p[0], cy: p[1], r, fill: (o.colors && o.colors[li]) || '#fffdf6', stroke: INK, 'stroke-width': 2.6, class: `node-${li}-${ni}` }, fxi);
    }));
    if (o.labels) o.labels.forEach((lab, i) => {
      if (lab) V.text(fxi, xs[i], (Math.max(...layers) - 1) * (o.gapY || 52) / 2 + 40, lab, { size: 14, color: 'var(--ink-soft)' });
    });
    return fxi;
  },

  /* ---------- 小图标(局部坐标以中心为原点,默认 ~26px) ---------- */
  icon(stage, id, name, o = {}) {
    const { fxi } = V.shell(stage, id, o.x, o.y, { transform: `translate(${o.x || 0},${o.y || 0}) scale(${o.s || 1})` });
    const st = { fill: 'none', stroke: o.color || INK, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const P = (d, extra) => V.el('path', { d, ...st, ...(extra || {}) }, fxi);
    const C = (cx, cy, r, extra) => V.el('circle', { cx, cy, r, ...st, ...(extra || {}) }, fxi);
    const soft = o.soft || '#fffdf6';
    switch (name) {
      case 'gear':
        C(0, 0, 8, { fill: soft });
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          P(`M${(11 * Math.cos(a)).toFixed(1)} ${(11 * Math.sin(a)).toFixed(1)} L${(15 * Math.cos(a)).toFixed(1)} ${(15 * Math.sin(a)).toFixed(1)}`);
        }
        C(0, 0, 3, { fill: o.color || INK });
        break;
      case 'db':
        V.el('ellipse', { cx: 0, cy: -9, rx: 11, ry: 4.5, ...st, fill: soft }, fxi);
        P('M-11 -9 V8 Q0 13.5 11 8 V-9');
        P('M-11 -1 Q0 4 11 -1', { 'stroke-width': 2 });
        break;
      case 'chat':
        P('M-12 -10 H12 Q15 -10 15 -7 V3 Q15 6 12 6 H-2 L-9 12 V6 H-12 Q-15 6 -15 3 V-7 Q-15 -10 -12 -10 Z', { fill: soft });
        [-6, 0, 6].forEach(x => C(x, -2, 1.8, { fill: o.color || INK, stroke: 'none' }));
        break;
      case 'shield':
        P('M0 -12 L10 -7 V1 Q10 10 0 13.5 Q-10 10 -10 1 V-7 Z', { fill: soft });
        P('M-4.5 0 L-1 4 L5 -4.5');
        break;
      case 'rocket':
        P('M0 -14 Q7 -7 6 4 L-6 4 Q-7 -7 0 -14 Z', { fill: soft });
        P('M6 1 L12 7 L5 8');
        P('M-6 1 L-12 7 L-5 8');
        C(0, -4, 2.6);
        P('M-2 6 Q0 12 2 6');
        break;
      case 'bulb':
        C(0, -3, 8.5, { fill: soft });
        P('M-4 6 H4 M-3 9.5 H3');
        [[-13, -8, -10, -10], [13, -8, 10, -10], [0, -16, 0, -13]].forEach(([a, b, c2, d]) => P(`M${a} ${b} L${c2} ${d}`));
        break;
      case 'book':
        P('M0 -10 Q-8 -13 -13 -11 V9 Q-8 7 0 10 Q8 7 13 9 V-11 Q8 -13 0 -10 Z', { fill: soft });
        P('M0 -10 V10');
        break;
      case 'search':
        C(-2, -2, 8, { fill: soft });
        P('M4 4 L12 12');
        break;
      case 'chip':
        V.el('rect', { x: -9, y: -9, width: 18, height: 18, rx: 3, ...st, fill: soft }, fxi);
        V.el('rect', { x: -4, y: -4, width: 8, height: 8, rx: 1.5, ...st }, fxi);
        [-5, 0, 5].forEach(v => { P(`M${v} -9 V-14`); P(`M${v} 9 V14`); P(`M-9 ${v} H-14`); P(`M9 ${v} H14`); });
        break;
      case 'wrench':
        P('M-10 10 L2 -2', { 'stroke-width': 3.4 });
        C(6, -6, 7);
        P('M6 -13 L6 -3 M2.5 -9.5 H12.5');
        break;
      case 'cloud':
        P('M-12 5 Q-16 5 -15 1 Q-14 -3 -9 -2 Q-8 -9 0 -8 Q7 -9 8 -2 Q15 -3 14 3 Q13 7 8 6 H-10 Q-12 6 -12 5 Z', { fill: soft });
        break;
      case 'brain':
        P('M-2 -11 Q6 -13 8 -5 Q14 -2 10 4 Q12 11 4 10 Q1 13 -2 10 Q-10 12 -10 4 Q-15 0 -9 -4 Q-9 -12 -2 -11 Z', { fill: soft });
        P('M-1 -10 Q1 -4 -2 2 M4 -4 Q1 0 5 5', { 'stroke-width': 2 });
        break;
      case 'target':
        C(0, 0, 11, { fill: soft }); C(0, 0, 6.5); C(0, 0, 2.2, { fill: o.color || INK, stroke: 'none' });
        break;
      case 'flag':
        P('M-8 -13 V13');
        P('M-8 -12 Q0 -15 8 -11 Q2 -7 -8 -8 Z', { fill: soft });
        break;
      case 'lock':
        V.el('rect', { x: -9, y: -2, width: 18, height: 13, rx: 3, ...st, fill: soft }, fxi);
        P('M-5 -2 V-6 Q-5 -12 0 -12 Q5 -12 5 -6 V-2');
        C(0, 4.5, 2, { fill: o.color || INK, stroke: 'none' });
        break;
      case 'flask':
        P('M-3 -11 H3 M-2 -11 L-8 4 Q-10 10 -4 10 H4 Q10 10 8 4 L2 -11', { fill: soft });
        C(-2, 5, 1.4, { fill: o.color || INK, stroke: 'none' }); C(3, 3, 1.4, { fill: o.color || INK, stroke: 'none' });
        break;
      case 'eye':
        P('M-12 0 Q0 -11 12 0 Q0 11 -12 0 Z', { fill: soft });
        C(0, 0, 4, { fill: o.color || INK, stroke: 'none' });
        break;
      case 'stack':
        [[-9, -10], [-6, -3], [-3, 4]].forEach(([x, y]) => {
          V.el('rect', { x, y, width: 18, height: 7, rx: 2, ...st, fill: soft }, fxi);
        });
        break;
      case 'link':
        P('M-4 -4 L-8 -8 Q-13 -13 -8 -17 Q-4 -21 0 -17 L2 -15', { fill: 'none' });
        P('M4 4 L8 8 Q13 13 8 17 Q4 21 0 17 L-2 15');
        break;
      case 'gauge':
        P('M-11 7 Q-13 -8 0 -10 Q13 -8 11 7', { fill: soft });
        P('M0 5 L7 -5');
        C(0, 5, 2, { fill: o.color || INK, stroke: 'none' });
        break;
      case 'sparkle':
        P('M0 -13 Q1.5 -2 13 0 Q1.5 2 0 13 Q-1.5 2 -13 0 Q-1.5 -2 0 -13 Z', { fill: o.color || '#eeb42c', stroke: o.color || INK, 'stroke-width': 2 });
        break;
      case 'key':
        C(-6, -6, 5.5, { fill: soft });
        P('M-2 -2 L9 9 M5 5 L9 1 M8 8 L12 4');
        break;
      case 'balloon':
        V.el('ellipse', { cx: 0, cy: -4, rx: 9, ry: 11, ...st, fill: soft }, fxi);
        P('M0 7 Q-2 11 0 14 Q2 11 0 7');
        P('M0 -15 Q3 -13 3 -10', { 'stroke-width': 2 });
        break;
      default:
        C(0, 0, 10, { fill: soft });
    }
    return fxi;
  },

  /* ---------- 装饰 ---------- */
  sparkle(stage, id, o) {
    return V.icon(stage, id, 'sparkle', { ...o, color: o.color, soft: 'none' });
  },
  underline(stage, id, o) { /* 手绘波浪下划线 */
    const { fxi } = V.shell(stage, id, o.x, o.y);
    let d = `M0 0`;
    const seg = o.seg || 22, n = Math.max(2, Math.round(o.w / seg));
    for (let i = 0; i < n; i++) d += ` Q${(i + 0.5) * seg} ${i % 2 ? 5 : -5} ${(i + 1) * seg} 0`;
    V.el('path', { d, fill: 'none', stroke: o.color || '#eeb42c', 'stroke-width': o.width || 4, 'stroke-linecap': 'round' }, fxi);
    return fxi;
  },
  axis(stage, id, o) { /* 二维坐标轴 */
    const { fxi } = V.shell(stage, id, o.x, o.y);
    V.el('path', { d: 'M0 0 V' + (-o.h), fill: 'none', stroke: INK, 'stroke-width': 2.6, 'marker-end': '' }, fxi);
    V.el('path', { d: `M0 0 H${o.w}`, fill: 'none', stroke: INK, 'stroke-width': 2.6 }, fxi);
    P2(fxi, `M${o.w} 0 l-9 -4 v8 z`, INK);
    P2(fxi, `M0 ${-o.h} l-4 9 h8 z`, INK);
    if (o.xlabel) V.text(fxi, o.w + 6, 16, o.xlabel, { size: 13, anchor: 'start', color: 'var(--ink-soft)' });
    if (o.ylabel) V.text(fxi, 10, -o.h - 8, o.ylabel, { size: 13, anchor: 'start', color: 'var(--ink-soft)' });
    return fxi;
  },
};

function P2(parent, d, color) {
  V.el('path', { d, fill: color, stroke: 'none' }, parent);
}

J2A.V = V;
})();
