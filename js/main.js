/* ============================================================
   main.js — hash 路由 + 首页(课程地图)
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const app = document.getElementById('app');
let currentPlayer = null;

function teardown() {
  if (currentPlayer) { currentPlayer.destroy(); currentPlayer = null; }
}

/* ---------- 首页 ---------- */
function renderHome() {
  teardown();
  const cat = J2A.catalog;
  const done = J2A.progress.count();

  app.innerHTML = '';
  const home = document.createElement('div');
  home.className = 'home';

  /* 主 CTA 目标:第一个没看完的集(全部看完则回到第 1 集) */
  const ready = e => !!J2A.episodes[e.id];
  const firstUndone = cat.episodes.find(e => !J2A.progress.isDone(e.id) && ready(e))
    || cat.episodes.find(ready) || cat.episodes[0];
  const allDone = done >= cat.episodes.length && done > 0;
  const currentCh = cat.episodes.find(e => !J2A.progress.isDone(e.id) && ready(e))?.ch ?? null;

  /* ---- 头部 ---- */
  const hero = document.createElement('section');
  hero.className = 'hero sketch-box';
  hero.innerHTML = `
    <div class="hero-mascot"><svg viewBox="0 0 150 160" aria-hidden="true"></svg></div>
    <div class="hero-body">
      <div class="hero-kicker">JAVA → AI · 有声手绘动画课</div>
      <h1 class="hero-title">码上<span class="hl">懂</span> AI</h1>
      <p class="hero-desc">写给 Java 工程师的全景 AI 课:<b>16 集</b>动画,从机器学习、Transformer 一路讲到 RAG、Agent 与 Spring AI。
      每个概念都用你熟悉的 Java 世界打比方——Function Calling 像定义接口,量化像把 double 换成 byte。</p>
      <div class="hero-cta-row">
        <a class="btn primary hero-cta" href="#/ep/${firstUndone.id}">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5 L19 12 L7 19.5 Z"/></svg>
          ${done === 0 ? `从第 ${firstUndone.no} 集开始` : allDone ? '全部看完 · 再刷一遍' : `继续 · ${firstUndone.no} ${firstUndone.title}`}
        </a>
        <div class="hero-progress">
          <span class="progress-strip" role="img" aria-label="学习进度:${done} / ${cat.episodes.length} 集">
            ${cat.episodes.map(e => `<i${J2A.progress.isDone(e.id) ? ' class="on"' : ''} title="${e.no} ${e.title}"></i>`).join('')}
          </span>
          <span class="progress-text">已看 <b>${done}</b> / ${cat.episodes.length} 集${allDone ? ' · 全部完成!' : ''}</span>

        </div>
      </div>
      <div class="hero-stats">
        <span class="tag">${J2A.icon('route')}5 站路线</span>
        <span class="tag">${J2A.icon('film')}${cat.episodes.length} 集动画</span>
        <span class="tag">${J2A.icon('coffee')}Java 视角类比</span>
        <span class="tag">${J2A.icon('sound')}有声旁白</span>
      </div>
    </div>`;
  home.appendChild(hero);

  /* 吉祥物 */
  const heroSvg = hero.querySelector('svg');
  const st = new J2A.Stage(heroSvg);
  J2A.V.baodou(st, 'mascot', { x: 75, y: 82, s: 1.1, mood: 'happy', arm: 'wave' });
  st.reveal('mascot', 'pop');
  st.uncls('mascot', 'fx-pop'); st.cls('mascot', 'fx-bob');

  /* ---- 路线图 ---- */
  const route = document.createElement('section');
  route.className = 'route-section';
  route.innerHTML = `<h2>${J2A.icon('compass', 22)} 学习路线</h2><p class="sub">五站走完,从地基到深水区——插小旗的是你当前的出发站,点击任意一站跳到对应章节。</p>`;
  const routeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  routeSvg.setAttribute('viewBox', '0 0 1040 235');
  routeSvg.setAttribute('class', 'route-map');
  routeSvg.setAttribute('aria-hidden', 'true');

  const pts = cat.chapters.map((c, i) => [95 + i * 213, i % 2 === 0 ? 128 : 58]);
  const dPath = J2A.V.smoothPath(pts);
  const ink = '#3b3a35';
  const mk = (tag, attrs) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    routeSvg.appendChild(e);
    return e;
  };
  mk('path', { d: dPath, fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-dasharray': '1 10', 'stroke-linecap': 'round' });
  cat.chapters.forEach((c, i) => {
    const [x, y] = pts[i];
    const doneAll = cat.episodes.filter(e => e.ch === c.id).every(e => J2A.progress.isDone(e.id));
    const isCur = !doneAll && c.id === currentCh;
    const g = mk('g', { class: 'route-station', style: 'cursor:pointer' });
    const el = (tag, attrs, txt) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (txt !== undefined) e.textContent = txt;
      g.appendChild(e);
      return e;
    };
    el('circle', { cx: x, cy: y, r: 33, fill: doneAll ? '#efe6d2' : isCur ? 'var(--yellow-soft)' : '#fffdf6', stroke: ink, 'stroke-width': 3, ...(isCur ? { 'stroke-width': 3.5 } : {}) });
    el('circle', { cx: x, cy: y, r: 26, fill: 'var(--paper)', stroke: 'none' });
    el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: doneAll ? '#a49e8f' : ink }, String(c.id));
    el('text', { x, y: y + 56, 'text-anchor': 'middle', 'font-size': 16.5, 'font-weight': 700, fill: doneAll ? '#a49e8f' : ink }, c.title);
    el('text', { x, y: y + 76, 'text-anchor': 'middle', 'font-size': 12, fill: '#75705f' }, `${cat.episodes.filter(e => e.ch === c.id).length} 集`);
    if (doneAll) {
      el('path', { d: `M${x + 20} ${y - 20} l6 6 l11 -13`, fill: 'none', stroke: '#57a05e', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    }
    if (isCur) { /* 当前站:手绘黄笔圈 + 小旗(上排站点缩短旗杆防出界) */
      const ringD = J2A.V.roughClosed(J2A.V.ellipsePts(43, 43, 16, x, y), 'ring' + c.id, 3.5);
      el('path', { d: ringD, fill: 'none', stroke: 'var(--yellow)', 'stroke-width': 4, 'stroke-linecap': 'round' });
      const flag = el('g', { class: 'route-flag' });
      const fp = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); flag.appendChild(e); return e; };
      const top = Math.max(14, y - 64);
      fp('path', { d: `M${x + 12} ${y - 30} L${x + 12} ${top}`, stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' });
      fp('path', { d: `M${x + 12} ${top} L${x + 44} ${top + 9} L${x + 12} ${top + 18} Z`, fill: 'var(--red)', stroke: ink, 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    }
    const anchor = document.createElementNS('http://www.w3.org/2000/svg', 'a');
    anchor.setAttribute('href', '#chapter-' + c.id);
    anchor.setAttribute('style', 'text-decoration:none');
    g.replaceWith(anchor);
    anchor.appendChild(g);
  });
  route.appendChild(routeSvg);
  home.appendChild(route);

  /* ---- 章节卡片 ---- */
  cat.chapters.forEach(c => {
    const sec = document.createElement('section');
    sec.className = 'chapter';
    sec.id = 'chapter-' + c.id;
    sec.innerHTML = `
      <div class="chapter-head">
        <span class="chapter-no" style="background:${c.color};transform:rotate(-2deg)">第 ${c.id} 站</span>
        <h2 style="margin:0">${c.title}</h2>
      </div>
      <p class="sub">${c.desc}</p>`;
    const grid = document.createElement('div');
    grid.className = 'ep-grid';
    cat.episodes.filter(e => e.ch === c.id).forEach(e => {
      const ready = !!J2A.episodes[e.id];
      const isDone = J2A.progress.isDone(e.id);
      const card = document.createElement(ready ? 'a' : 'div');
      card.className = 'ep-card sketch-box' + (ready ? '' : ' coming');
      card.dataset.ch = String(c.id);
      if (ready) card.setAttribute('href', '#/ep/' + e.id);
      card.innerHTML = `
        <div class="ep-no">${e.no}</div>
        <div class="ep-card-body">
          <div class="ep-card-title">${e.title}</div>
          <p class="ep-card-sum">${e.summary}</p>
          <div class="ep-card-meta">
            <span class="meta-time">${J2A.icon('clock', 13)}≈${Math.round(e.duration / 60)} 分钟</span>
            ${isDone ? '<span class="ep-done">✓ 已看完</span>' : ''}
            ${ready ? '' : '<span class="coming-badge">制作中…</span>'}
          </div>
        </div>`;
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    home.appendChild(sec);
  });

  /* ---- 页脚 ---- */
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `<div class="divider"></div>码上懂 AI · 零依赖静态站,可直接部署在 GitHub Pages · 旁白音频由 Edge TTS 本地生成`;
  home.appendChild(footer);

  app.appendChild(home);
}

/* ---------- 路由 ---------- */
function route() {
  const m = location.hash.match(/^#\/ep\/(ep\d+)/);
  if (m && J2A.episodes[m[1]]) {
    teardown();
    currentPlayer = J2A.renderPlayer(m[1], app);
    window.scrollTo(0, 0);
  } else {
    renderHome();
  }
}
window.addEventListener('hashchange', route);
route();
})();
