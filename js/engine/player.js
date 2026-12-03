/* ============================================================
   player.js — 播放器 UI:组装 舞台 / 字幕 / 控制条 / 结尾卡
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;

const ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5 L19 12 L7 19.5 Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 5 L9 12 L17 19 Z"/><rect x="5.5" y="5" width="3" height="14" rx="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5 L15 12 L7 19 Z"/><rect x="15.5" y="5" width="3" height="14" rx="1.2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 L8 12 L15 19"/></svg>',
};
const SPEEDS = [0.75, 1, 1.25, 1.5];

function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function renderPlayer(epId, mount) {
  const meta = J2A.catalog.episodes.find(e => e.id === epId);
  const ep = J2A.episodes[epId];
  const chapter = J2A.catalog.chapters.find(c => c.id === meta.ch);

  mount.innerHTML = '';
  const page = h('div', 'player-page');
  mount.appendChild(page);

  /* ---------- 顶栏 ---------- */
  const top = h('div', 'player-top');
  const back = h('button', 'btn small back', ICONS.back + ' 课程地图');
  back.addEventListener('click', () => { location.hash = '#/'; });
  const mid = h('div', 'mid');
  mid.appendChild(h('div', 'player-chapter', `第 ${chapter.id} 章 · ${chapter.title}`));
  mid.appendChild(h('div', 'player-title', `${meta.no} · ${meta.title}`));
  const audioNote = h('div', 'player-audio-missing', J2A.icon('hourglass', 13) + ' 本集旁白音频尚未生成,当前为字幕静音模式');
  mid.appendChild(audioNote);
  top.appendChild(back); top.appendChild(mid);
  page.appendChild(top);

  /* ---------- 舞台 ---------- */
  const wrap = h('div', 'stage-wrap');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 960 540');
  wrap.appendChild(svg);

  const subBar = h('div', 'subtitle-bar empty');
  const subSpeaker = h('span', 'subtitle-speaker', J2A.icon('grad', 12) + ' 宝豆');
  const subText = h('span', 'subtitle-text', '');
  subBar.appendChild(subSpeaker); subBar.appendChild(subText);
  wrap.appendChild(subBar);

  /* 封面:有断点时呈现「从第 X 段继续」(内容在算出分段数后填充) */
  const savedPos = J2A.progress.readPos(epId);
  const cover = h('div', 'stage-cover');
  wrap.appendChild(cover);
  page.appendChild(wrap);

  /* ---------- 控制条 ---------- */
  const controls = h('div', 'controls');
  const bPrev = h('button', 'ctl-btn', ICONS.prev); bPrev.title = '上一段(←)';
  const bPlay = h('button', 'ctl-btn main', ICONS.play); bPlay.title = '播放/暂停(空格)';
  const bNext = h('button', 'ctl-btn', ICONS.next); bNext.title = '下一段(→)';
  const zone = h('div', 'progress-zone');
  const meta2 = h('div', 'progress-meta');
  const beatLabel = h('span', '', '00 / 00');
  const totalLabel = h('span', '', '');
  meta2.appendChild(beatLabel); meta2.appendChild(totalLabel);
  const track = h('div', 'progress-track');
  zone.appendChild(meta2); zone.appendChild(track);
  const speedCtl = h('div', 'speed-ctl');
  speedCtl.setAttribute('role', 'radiogroup');
  speedCtl.setAttribute('aria-label', '播放倍速');
  SPEEDS.forEach(s => {
    const b = h('button', 'speed-btn' + (s === 1 ? ' on' : ''), s + 'x');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', s === 1 ? 'true' : 'false');
    b.title = s + ' 倍速';
    b.addEventListener('click', () => {
      speedCtl.querySelectorAll('.speed-btn').forEach(x => {
        x.classList.remove('on'); x.setAttribute('aria-checked', 'false');
      });
      b.classList.add('on'); b.setAttribute('aria-checked', 'true');
      tl.setSpeed(s);
    });
    speedCtl.appendChild(b);
  });
  /* radio 方向键漫游:← → 切换倍速 */
  speedCtl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const btns = Array.from(speedCtl.querySelectorAll('.speed-btn'));
    const i = btns.indexOf(document.activeElement);
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
    btns[n].focus();
    btns[n].click();
  });
  controls.appendChild(bPrev); controls.appendChild(bPlay); controls.appendChild(bNext);
  controls.appendChild(zone); controls.appendChild(speedCtl);
  controls.appendChild(h('div', 'keyboard-tip', '空格 播放/暂停 · ← → 上下一段 · Esc 返回'));
  page.appendChild(controls);

  /* ---------- 结尾卡 ---------- */
  const endOverlay = h('div', 'end-overlay hidden');
  wrap.appendChild(endOverlay);

  /* ---------- 引擎组装 ---------- */
  const stage = new J2A.Stage(svg);
  const narr = new J2A.Narration('audio/' + epId);
  const tl = new J2A.Timeline({
    stage, narr,
    onSubtitle(text, voice) {
      if (!text) { subBar.classList.add('empty'); return; }
      subBar.classList.remove('empty');
      subText.textContent = text;
      subSpeaker.innerHTML = (voice === 'xiaoxiao' ? J2A.icon('student', 12) + ' 同学' : J2A.icon('grad', 12) + ' 宝豆');
      subSpeaker.classList.toggle('student', voice === 'xiaoxiao');
    },
    onUpdate() {
      const p = tl.progress();
      beatLabel.textContent = String(Math.max(1, p.idx + 1)).padStart(2, '0') + ' / ' + String(p.total).padStart(2, '0');
      segments.forEach((seg, i) => {
        seg.classList.toggle('done', i < p.idx);
        seg.classList.toggle('cur', i === p.idx && tl.state !== 'idle');
        const fill = seg.querySelector('.fill');
        if (i < p.idx) fill.style.width = '100%';
        else if (i === p.idx) fill.style.width = (p.inBeat * 100).toFixed(1) + '%';
        else fill.style.width = '0%';
      });
      bPlay.innerHTML = tl.state === 'playing' ? ICONS.pause : ICONS.play;
    },
    onEnd() { showEnd(); },
  });

  /* 进度条分段:外层为命中区,内层 .bar>.fill 承担视觉 */
  const N = ep.scenes.reduce((s, sc) => s + sc.beats.length, 0);
  const segments = [];
  /* 用户主动 seek:同时收起结尾卡遮罩;封面可见时同步封面提示 */
  function seekFromUI(i) {
    endOverlay.classList.add('hidden');
    tl.seek(i);
    if (!cover.classList.contains('hidden')) { saved = tl.idx; updateCoverTip(); }
  }
  for (let i = 0; i < N; i++) {
    const seg = h('div', 'progress-seg');
    const bar = h('div', 'bar');
    bar.appendChild(h('div', 'fill'));
    seg.appendChild(bar);
    seg.addEventListener('click', () => seekFromUI(i));
    track.appendChild(seg);
    segments.push(seg);
  }

  /* ---------- 播放控制 ---------- */
  let saved = Math.min(savedPos, N - 1); /* 断点续播位置 */
  function updateCoverTip() {
    const tip = cover.querySelector('.cover-tip');
    if (tip) tip.innerHTML = (saved > 0
      ? `从第 ${String(saved + 1).padStart(2, '0')} 段继续`
      : '点击播放') + ` · 建议打开声音 ${J2A.icon('headphone', 14)}`;
  }
  let firstPlayStarted = false;
  async function firstPlay() {
    if (firstPlayStarted) return;
    firstPlayStarted = true;
    cover.classList.add('hidden');
    J2A.fx.pop();
    try { await narr.probe(); } catch (e) { /* 探测失败按静音模式走 */ }
    tl.play(); /* 启动段已 seek 到 saved */
  }
  cover.addEventListener('click', firstPlay, { once: true });
  bPlay.addEventListener('click', () => {
    if (!cover.classList.contains('hidden')) { firstPlay(); return; }
    if (firstPlayStarted && tl.state === 'idle') return; /* 探测窗口内忽略 */
    tl.toggle();
  });
  bPrev.addEventListener('click', () => seekFromUI(tl.idx - 1));
  bNext.addEventListener('click', () => seekFromUI(tl.idx + 1));

  /* ---------- 结尾卡 ---------- */
  function showEnd() {
    endOverlay.classList.remove('hidden');
    endOverlay.innerHTML = '';
    const card = h('div', 'sketch-box end-card');
    card.innerHTML = `<h3><svg class="chalk" viewBox="0 0 26 26"><rect x="2" y="6" width="22" height="15" rx="2.5" fill="#8fce74" stroke="#3b3a35" stroke-width="2.2"/><path d="M8 21 L7 25 L12 21" fill="#8fce74" stroke="#3b3a35" stroke-width="2.2" stroke-linejoin="round"/></svg>敲黑板 · 本集要点</h3>`;
    const ul = h('ul', '');
    (ep.keyPoints || []).forEach(k => { const li = h('li', ''); li.textContent = k; ul.appendChild(li); });
    card.appendChild(ul);
    const actions = h('div', 'end-actions');
    const replay = h('button', 'btn', J2A.icon('replay', 14) + ' 再看一遍');
    replay.addEventListener('click', () => { endOverlay.classList.add('hidden'); tl.restart(); });
    actions.appendChild(replay);
    const eps = J2A.catalog.episodes;
    const nextMeta = eps[eps.findIndex(e => e.id === epId) + 1];
    if (nextMeta && J2A.episodes[nextMeta.id]) {
      const nb = h('button', 'btn primary', J2A.icon('play', 12) + ' 下一集 · ' + nextMeta.title);
      nb.addEventListener('click', () => { location.hash = '#/ep/' + nextMeta.id; });
      actions.appendChild(nb);
    } else if (nextMeta) {
      actions.appendChild(h('span', 'coming-badge', '下一集制作中…'));
    } else {
      const home = h('button', 'btn primary', J2A.icon('grad', 14) + ' 回课程地图');
      home.addEventListener('click', () => { location.hash = '#/'; });
      actions.appendChild(home);
    }
    card.appendChild(actions);
    endOverlay.appendChild(card);
    J2A.fx.ding();
  }

  /* ---------- 键盘 ---------- */
  const onKey = (e) => {
    if (e.target.closest && e.target.closest('button,select,input')) return;
    if (e.code === 'Space') { e.preventDefault(); bPlay.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); seekFromUI(tl.idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seekFromUI(tl.idx - 1); }
    else if (e.key === 'Escape') { location.hash = '#/'; }
  };
  window.addEventListener('keydown', onKey);

  /* ---------- 启动 ---------- */
  window.__tl = tl; window.__narr = narr; /* 走查诊断用 */
  /* 播放中轻量刷新当前段填充(音频/静音模式通用) */
  const progTimer = setInterval(() => {
    if (tl.state !== 'playing') return;
    const p = tl.progress();
    const seg = segments[p.idx];
    if (seg) seg.querySelector('.fill').style.width = (p.inBeat * 100).toFixed(1) + '%';
  }, 400);
  tl.load(ep);
  /* 预备画面:有断点则直接重建到上次的段落,封面/段码与之保持一致 */
  if (saved > 0) {
    tl.seek(saved);
  } else {
    stage.clear();
    ep.scenes[0].setup(stage);
    tl.idx = 0;
    tl.state = 'idle';
    tl.onUpdate();
  }
  cover.innerHTML = `<div class="cover-play">${ICONS.play}</div><div class="cover-tip"></div>`;
  updateCoverTip();

  narr.probe().then(ok => {
    if (!ok) audioNote.style.display = 'inline-flex';
    const total = narr.totalMs(tl.beats);
    totalLabel.textContent = '≈ ' + Math.round(total / 60000) + ' 分钟';
  });

  return {
    destroy() {
      window.removeEventListener('keydown', onKey);
      clearInterval(progTimer);
      tl.destroy();
      narr.stop();
      stage.dispose(); /* 取消残余补间/计时器,避免僵尸 rAF 泄漏 */
    },
  };
}

J2A.renderPlayer = renderPlayer;
})();
