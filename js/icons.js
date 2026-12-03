/* ============================================================
   icons.js — UI 手绘线性图标库(供 main / player 共用)
   统一 24 viewBox + currentColor 描边,替代 emoji 充当图标。
   ============================================================ */
window.J2A = window.J2A || {};
(function () {
'use strict';

const P = {
  route:   '<path d="M9 4.5 L4 6.5 L4 19.5 L9 17.5 L15 19.5 L20 17.5 L20 4.5 L15 6.5 Z"/>\
            <path d="M9 4.5 L9 17.5 M15 6.5 L15 19.5 M4.5 13.5 c2-1.5 2.5-2.5 4.5-3 M15 11 c2 .5 3 2.5 4.5 3"/>',
  film:    '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/>\
            <path d="M10.5 9.5 L15 12 L10.5 14.5 Z"/>',
  coffee:  '<path d="M5 9 h11 v4.5 a4 4 0 0 1 -4 4 h-3 a4 4 0 0 1 -4 -4 Z"/>\
            <path d="M16 10.5 h1.6 a2.2 2.2 0 0 1 0 4.4 h-1.8"/>\
            <path d="M8 6.5 c0-1 1-1 1-2 M12 6.5 c0-1 1-1 1-2"/>',
  sound:   '<path d="M4.5 10 v4 h3 l4 4 V6 l-4 4 Z"/>\
            <path d="M14.5 9.5 a4 4 0 0 1 0 5 M17 7.5 a7.2 7.2 0 0 1 0 9"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/>\
            <path d="M15.2 8.8 L13.4 13.2 L9 15.2 L10.8 10.8 Z"/>',
  clock:   '<circle cx="12" cy="13" r="7.5"/>\
            <path d="M12 13 V9.2 M12 13 L14.8 15 M10 3.5 h4"/>',
  grad:    '<path d="M3 9.5 L12 5.5 L21 9.5 L12 13.5 Z"/>\
            <path d="M7 11.7 v4.1 c0 1.7 2.4 3.1 5 3.1 s5-1.4 5-3.1 v-4.1"/>\
            <path d="M20 10.2 v4.3"/>',
  student: '<circle cx="12" cy="7.2" r="3.2"/>\
            <path d="M5.5 19.5 c0-3.7 2.9-6.1 6.5-6.1 s6.5 2.4 6.5 6.1"/>',
  headphone: '<path d="M4 15 v-2 a8 8 0 0 1 16 0 v2"/>\
            <path d="M4 14.5 h2.8 a1 1 0 0 1 1 1 v3 a1 1 0 0 1 -1 1 H5.5 a1.5 1.5 0 0 1 -1.5 -1.5 Z"/>\
            <path d="M20 14.5 h-2.8 a1 1 0 0 0 -1 1 v3 a1 1 0 0 0 1 1 h1.3 a1.5 1.5 0 0 0 1.5 -1.5 Z"/>',
  replay:  '<path d="M5.5 13 a7 7 0 1 0 1.8 -6.2"/>\
            <path d="M5.5 4.2 v3.6 h3.6"/>',
  hourglass: '<path d="M7 4 h10 M7 20 h10"/>\
            <path d="M8 4 c0 4.2 3 4.6 3 8 s-3 3.8-3 8 M16 4 c0 4.2 -3 4.6 -3 8 s3 3.8 3 8"/>',
  play:    '<path d="M8 5 L18.5 12 L8 19 Z"/>',
};

/* icon(name, size) → 内联 svg 字符串 */
J2A.icon = function (name, size) {
  const body = P[name];
  if (!body) { console.warn('[icons] unknown icon:', name); return ''; }
  const s = size || 14;
  return '<svg class="ui-icon" viewBox="0 0 24 24" width="' + s + '" height="' + s
    + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + body + '</svg>';
};
J2A.ICONS = P;
})();
