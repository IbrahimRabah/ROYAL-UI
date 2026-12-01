#!/usr/bin/env node
/**
 * Generates the storefront's static illustrations (banners, hero, about/contact/portfolio art) as SVG,
 * in the Navy Blue & White palette, drawn around ROYAL IRON's own bar stools (square-frame, round-seat
 * with backrest, wire-cone). Run from the project root:  node scripts/brand-art/generate.js
 * Output goes to src/assets/images/brand/*.svg. Edit a scene here and re-run instead of editing the SVGs.
 */
const fs = require('fs');
const path = require('path');

const C = {
  white: '#FFFFFF',
  mist: '#F1F3F5',
  slate: '#64748B',
  navy: '#1F2A4A',
  navy2: '#2E3A5E',
  navy3: '#3B4A75',
  slate2: '#94A3B8',
  slate3: '#CBD5E1',
  wall: '#EEF1F5',
  floor: '#D5DCE6',
  floor2: '#C7D0DC',
  panel: '#E3E8EF',
};

const OUT = path.join(__dirname, '..', '..', 'src', 'assets', 'images', 'brand');

// ---------- primitives ----------
const r = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const ell = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

const shadow = (cx, fy, w, s = 1) => ell(cx, fy + 2 * s, w, 9 * s, C.navy, 'opacity="0.10"');

// ---------- the client's stools ----------
/** Backless square-frame stool (CH101 / CH105 / CH127 family). */
function stoolSquare(cx, fy, s = 1, o = {}) {
  const frame = o.frame || C.navy;
  const back = o.back || C.navy3;
  const seat = o.seat || C.white;
  const seatH = 262 * s;
  const half = 58 * s;
  const lw = 7 * s;
  const dx = 16 * s, dy = 12 * s; // depth offset for the rear legs
  return [
    shadow(cx + dx / 2, fy, 80 * s, s),
    // rear legs
    line(cx - half + dx, fy - seatH - dy, cx - half + dx, fy - dy, back, lw),
    line(cx + half + dx, fy - seatH - dy, cx + half + dx, fy - dy, back, lw),
    line(cx - half + dx, fy - 92 * s - dy, cx + half + dx, fy - 92 * s - dy, back, lw * 0.8),
    // side rails (depth)
    line(cx - half, fy - 92 * s, cx - half + dx, fy - 92 * s - dy, back, lw * 0.8),
    line(cx + half, fy - 92 * s, cx + half + dx, fy - 92 * s - dy, back, lw * 0.8),
    // front legs + rails
    line(cx - half, fy - seatH, cx - half, fy, frame, lw),
    line(cx + half, fy - seatH, cx + half, fy, frame, lw),
    line(cx - half, fy - 92 * s, cx + half, fy - 92 * s, frame, lw),
    line(cx - half, fy - seatH + 6 * s, cx + half, fy - seatH + 6 * s, frame, lw * 0.8),
    // cushion
    `<rect x="${cx - half - 8 * s}" y="${fy - seatH - 26 * s}" width="${2 * half + 16 * s + dx}" height="${24 * s}" rx="${7 * s}" fill="${seat}" stroke="${C.slate3}" stroke-width="${1.5 * s}"/>`,
    `<rect x="${cx - half - 8 * s}" y="${fy - seatH - 8 * s}" width="${2 * half + 16 * s + dx}" height="${6 * s}" rx="${3 * s}" fill="${C.navy}" opacity="0.08"/>`,
  ].join('');
}

/** Round seat with a curved backrest and foot ring (CH133 / CH253 family). */
function stoolBack(cx, fy, s = 1, o = {}) {
  const frame = o.frame || C.navy;
  const back = o.back || C.navy3;
  const seat = o.seat || C.navy;
  const sy = fy - 250 * s;
  const lw = 6 * s;
  return [
    shadow(cx, fy, 78 * s, s),
    // rear legs
    line(cx - 34 * s, sy, cx - 52 * s, fy - 8 * s, back, lw),
    line(cx + 34 * s, sy, cx + 52 * s, fy - 8 * s, back, lw),
    // foot ring
    `<ellipse cx="${cx}" cy="${fy - 86 * s}" rx="${58 * s}" ry="${13 * s}" fill="none" stroke="${frame}" stroke-width="${lw * 0.8}"/>`,
    // front legs
    line(cx - 44 * s, sy + 8 * s, cx - 66 * s, fy, frame, lw),
    line(cx + 44 * s, sy + 8 * s, cx + 66 * s, fy, frame, lw),
    // backrest: two uprights and a curved band
    line(cx - 46 * s, sy, cx - 54 * s, sy - 118 * s, frame, lw),
    line(cx + 46 * s, sy, cx + 54 * s, sy - 118 * s, frame, lw),
    p(`M${cx - 66 * s} ${sy - 112 * s} Q${cx} ${sy - 146 * s} ${cx + 66 * s} ${sy - 112 * s} L${cx + 62 * s} ${sy - 90 * s} Q${cx} ${sy - 120 * s} ${cx - 62 * s} ${sy - 90 * s} Z`, seat),
    // seat
    ell(cx, sy + 8 * s, 66 * s, 15 * s, C.navy, 'opacity="0.25"'),
    ell(cx, sy, 66 * s, 16 * s, seat),
    ell(cx, sy - 5 * s, 58 * s, 10 * s, C.white, 'opacity="0.12"'),
  ].join('');
}

/** Wire-cone base with a soft cushion (CH104 / CH109 family). */
function stoolCone(cx, fy, s = 1, o = {}) {
  const frame = o.frame || C.navy;
  const seat = o.seat || C.white;
  const sy = fy - 240 * s;
  const lw = 3.5 * s;
  const out = [shadow(cx, fy, 82 * s, s)];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const xt = cx - 50 * s + t * 100 * s;
    const xb = cx - 76 * s + t * 152 * s;
    out.push(line(xt, sy + 10 * s, xb, fy - 4 * s, frame, lw, i % 2 ? 'opacity="0.55"' : ''));
  }
  out.push(`<ellipse cx="${cx}" cy="${fy - 4 * s}" rx="${76 * s}" ry="${12 * s}" fill="none" stroke="${frame}" stroke-width="${lw * 1.4}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${fy - 110 * s}" rx="${63 * s}" ry="${10 * s}" fill="none" stroke="${frame}" stroke-width="${lw * 1.2}"/>`);
  // low back hoop
  out.push(p(`M${cx - 58 * s} ${sy + 4 * s} Q${cx - 60 * s} ${sy - 60 * s} ${cx} ${sy - 64 * s} Q${cx + 60 * s} ${sy - 60 * s} ${cx + 58 * s} ${sy + 4 * s}`, 'none', `stroke="${frame}" stroke-width="${lw * 1.3}"`));
  out.push(`<rect x="${cx - 62 * s}" y="${sy - 16 * s}" width="${124 * s}" height="${28 * s}" rx="${14 * s}" fill="${seat}" stroke="${C.slate3}" stroke-width="${1.5 * s}"/>`);
  return out.join('');
}

// ---------- room pieces ----------
function room(w, h, floorY) {
  return [
    `<defs><linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.mist}"/><stop offset="1" stop-color="${C.wall}"/></linearGradient>`,
    `<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBFCFE"/><stop offset="1" stop-color="#DCE3EC"/></linearGradient>`,
    `<radialGradient id="glow" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.75"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`,
    r(0, 0, w, h, 'url(#wallG)'),
    r(0, floorY, w, h - floorY, C.floor),
    r(0, floorY, w, 10, C.white),
    r(0, floorY + 10, w, 4, C.slate3),
  ].join('');
}

function windowPane(x, y, w, h, cols = 2, rows = 3) {
  const out = [r(x - 10, y - 10, w + 20, h + 20, C.white, `stroke="${C.slate3}" stroke-width="2"`), r(x, y, w, h, 'url(#glass)')];
  for (let i = 1; i < cols; i++) out.push(r(x + (w * i) / cols - 4, y, 8, h, C.white));
  for (let j = 1; j < rows; j++) out.push(r(x, y + (h * j) / rows - 4, w, 8, C.white));
  // light streaks
  out.push(p(`M${x + w * 0.15} ${y + h} L${x + w * 0.55} ${y} L${x + w * 0.7} ${y} L${x + w * 0.3} ${y + h} Z`, C.white, 'opacity="0.35"'));
  out.push(r(x - 22, y + h + 10, w + 44, 14, C.white, `stroke="${C.slate3}" stroke-width="2"`));
  return out.join('');
}

function plant(cx, fy, s = 1) {
  const leaves = [];
  const specs = [
    [-40, -150, -35, C.slate], [30, -170, 30, C.navy3], [-10, -215, -8, C.slate],
    [45, -235, 40, C.slate2], [-50, -240, -45, C.navy3], [10, -280, 10, C.slate], [-28, -190, -60, C.slate2],
  ];
  for (const [dx, dy, rot, fill] of specs) {
    leaves.push(line(cx, fy - 80 * s, cx + dx * s * 0.6, fy + dy * s + 30 * s, C.slate, 3 * s));
    leaves.push(`<ellipse cx="${cx + dx * s}" cy="${fy + dy * s}" rx="${16 * s}" ry="${38 * s}" fill="${fill}" transform="rotate(${rot} ${cx + dx * s} ${fy + dy * s})"/>`);
  }
  return [
    shadow(cx, fy, 52 * s, s),
    ...leaves,
    p(`M${cx - 42 * s} ${fy - 92 * s} L${cx + 42 * s} ${fy - 92 * s} L${cx + 32 * s} ${fy} L${cx - 32 * s} ${fy} Z`, C.navy),
    r(cx - 46 * s, fy - 100 * s, 92 * s, 12 * s, C.navy2, `rx="${4 * s}"`),
  ].join('');
}

function pendant(cx, top, len, s = 1, glowH = 260) {
  const y = top + len;
  return [
    p(`M${cx - 26 * s} ${y + 40 * s} L${cx - 150 * s} ${y + glowH * s} L${cx + 150 * s} ${y + glowH * s} L${cx + 26 * s} ${y + 40 * s} Z`, 'url(#glow)', 'opacity="0.8"'),
    line(cx, top, cx, y, C.slate, 2.5 * s),
    p(`M${cx - 46 * s} ${y + 44 * s} Q${cx - 44 * s} ${y} ${cx} ${y} Q${cx + 44 * s} ${y} ${cx + 46 * s} ${y + 44 * s} Z`, C.navy),
    ell(cx, y + 44 * s, 46 * s, 7 * s, C.navy2),
    ell(cx, y + 46 * s, 16 * s, 5 * s, '#FFFFFF'),
  ].join('');
}

function art(x, y, w, h) {
  return [
    r(x, y, w, h, C.navy, `rx="3"`),
    r(x + 12, y + 12, w - 24, h - 24, '#E7ECF2'),
    `<circle cx="${x + w * 0.62}" cy="${y + h * 0.38}" r="${Math.min(w, h) * 0.14}" fill="${C.slate2}"/>`,
    p(`M${x + 12} ${y + h - 12} L${x + 12} ${y + h * 0.7} Q${x + w * 0.3} ${y + h * 0.45} ${x + w * 0.5} ${y + h * 0.68} Q${x + w * 0.7} ${y + h * 0.55} ${x + w - 12} ${y + h * 0.72} L${x + w - 12} ${y + h - 12} Z`, C.slate),
  ].join('');
}

function island(x, fy, w, h = 270) {
  const top = fy - h;
  const out = [
    ell(x + w / 2, fy + 4, w / 2 + 20, 12, C.navy, 'opacity="0.08"'),
    r(x, top + 26, w, h - 26, C.panel),
  ];
  const panels = Math.max(2, Math.round(w / 190));
  for (let i = 1; i < panels; i++) out.push(r(x + (w * i) / panels - 2, top + 40, 4, h - 52, C.slate3));
  out.push(r(x, fy - 12, w, 12, C.slate3));
  out.push(r(x - 24, top, w + 48, 28, C.white, `stroke="${C.slate3}" stroke-width="2"`));
  out.push(r(x - 24, top + 22, w + 48, 6, C.slate2, 'opacity="0.5"'));
  return out.join('');
}

function counterProps(x, y) {
  // a bowl, two jars and a small vase on a counter top at y
  return [
    p(`M${x} ${y} Q${x + 40} ${y + 30} ${x + 80} ${y} Z`, C.navy),
    ell(x + 40, y, 40, 6, C.navy2),
    `<circle cx="${x + 28}" cy="${y - 8}" r="10" fill="${C.slate2}"/><circle cx="${x + 48}" cy="${y - 10}" r="11" fill="${C.white}" stroke="${C.slate3}"/>`,
    r(x + 130, y - 46, 26, 46, C.white, `rx="6" stroke="${C.slate3}" stroke-width="2"`),
    r(x + 164, y - 34, 22, 34, C.slate, `rx="6"`),
    r(x + 128, y - 54, 30, 10, C.navy, 'rx="3"'),
  ].join('');
}

function shelf(x, y, w) {
  return [
    r(x, y, w, 10, C.navy2, 'rx="2"'),
    r(x + 30, y - 70, 34, 70, C.white, `rx="14" stroke="${C.slate3}" stroke-width="2"`),
    r(x + 76, y - 44, 28, 44, C.slate, 'rx="10"'),
    p(`M${x + w - 120} ${y} L${x + w - 120} ${y - 56} L${x + w - 80} ${y - 56} L${x + w - 80} ${y} Z`, C.navy),
    p(`M${x + w - 74} ${y} L${x + w - 70} ${y - 48} L${x + w - 40} ${y - 48} L${x + w - 36} ${y} Z`, C.slate2),
  ].join('');
}

function barTable(cx, fy, s = 1) {
  return [
    shadow(cx, fy, 110 * s, s),
    r(cx - 130 * s, fy - 300 * s, 260 * s, 18 * s, C.white, `rx="${4 * s}" stroke="${C.slate3}" stroke-width="2"`),
    line(cx, fy - 282 * s, cx, fy - 10 * s, C.navy, 12 * s),
    p(`M${cx - 70 * s} ${fy} Q${cx} ${fy - 30 * s} ${cx + 70 * s} ${fy} Z`, C.navy),
    `<circle cx="${cx - 40 * s}" cy="${fy - 318 * s}" r="${16 * s}" fill="${C.slate2}"/>`,
    r(cx + 20 * s, fy - 350 * s, 26 * s, 50 * s, C.white, `rx="${8 * s}" stroke="${C.slate3}" stroke-width="2"`),
  ].join('');
}

function rug(cx, fy, rx, ry = 34) {
  return ell(cx, fy, rx, ry, C.panel) + ell(cx, fy, rx - 18, ry - 8, 'none', `stroke="${C.slate3}" stroke-width="2"`);
}

// ---------- ironwork ----------
function scroll(cx, cy, rr, stroke, w) {
  return `<path d="M${cx - rr} ${cy} a${rr} ${rr} 0 1 1 ${rr} ${rr} a${rr * 0.55} ${rr * 0.55} 0 1 1 ${rr * 0.1} ${-rr * 0.9}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
}

/** Arched steel ("crital") window / door with a fine grid. */
function critalArch(x, y, w, h, stroke = C.navy) {
  const rr = w / 2;
  const out = [];
  out.push(`<path d="M${x} ${y + h} L${x} ${y + rr} A${rr} ${rr} 0 0 1 ${x + w} ${y + rr} L${x + w} ${y + h} Z" fill="url(#glass)"/>`);
  const cols = 4, rows = 7;
  for (let i = 1; i < cols; i++) {
    const xx = x + (w * i) / cols;
    const dy = rr - Math.sqrt(Math.max(0, rr * rr - (xx - x - rr) ** 2));
    out.push(line(xx, y + dy, xx, y + h, stroke, 5));
  }
  for (let j = 1; j < rows; j++) {
    const yy = y + rr + ((h - rr) * j) / rows;
    out.push(line(x, yy, x + w, yy, stroke, 5));
  }
  out.push(`<path d="M${x} ${y + rr} A${rr} ${rr} 0 0 1 ${x + w} ${y + rr}" fill="none" stroke="${stroke}" stroke-width="5"/>`);
  out.push(`<path d="M${x + rr * 0.35} ${y + rr} A${rr * 0.65} ${rr * 0.65} 0 0 1 ${x + w - rr * 0.35} ${y + rr}" fill="none" stroke="${stroke}" stroke-width="4"/>`);
  out.push(line(x, y + rr, x + w, y + rr, stroke, 5));
  out.push(`<path d="M${x} ${y + h} L${x} ${y + rr} A${rr} ${rr} 0 0 1 ${x + w} ${y + rr} L${x + w} ${y + h} Z" fill="none" stroke="${stroke}" stroke-width="12"/>`);
  out.push(p(`M${x + w * 0.2} ${y + h} L${x + w * 0.6} ${y + rr * 0.4} L${x + w * 0.75} ${y + rr * 0.5} L${x + w * 0.35} ${y + h} Z`, C.white, 'opacity="0.3"'));
  return out.join('');
}

/** Decorative wrought-iron gate panel with scrolls. */
function gate(x, y, w, h, stroke = C.navy) {
  const out = [r(x, y, w, h, 'none', `stroke="${stroke}" stroke-width="12"`)];
  const bars = Math.round(w / 46);
  for (let i = 1; i < bars; i++) out.push(line(x + (w * i) / bars, y + 6, x + (w * i) / bars, y + h - 6, stroke, 5));
  out.push(line(x, y + h * 0.28, x + w, y + h * 0.28, stroke, 7));
  out.push(line(x, y + h * 0.82, x + w, y + h * 0.82, stroke, 7));
  for (let i = 0; i < bars; i++) {
    const cx = x + (w * (i + 0.5)) / bars;
    out.push(scroll(cx - 6, y + h * 0.16, 13, stroke, 4));
    out.push(`<circle cx="${cx}" cy="${y + h * 0.9}" r="9" fill="none" stroke="${stroke}" stroke-width="4"/>`);
  }
  // spear tips
  for (let i = 1; i < bars; i++) {
    const xx = x + (w * i) / bars;
    out.push(p(`M${xx - 9} ${y - 2} L${xx} ${y - 26} L${xx + 9} ${y - 2} Z`, stroke));
  }
  return out.join('');
}

function stairRail(x, fy, steps, stepW, stepH) {
  const out = [];
  let d = `M${x} ${fy}`;
  for (let i = 0; i < steps; i++) d += ` L${x + i * stepW} ${fy - (i + 1) * stepH} L${x + (i + 1) * stepW} ${fy - (i + 1) * stepH}`;
  d += ` L${x + steps * stepW} ${fy} Z`;
  out.push(p(d, C.white, `stroke="${C.slate3}" stroke-width="2"`));
  for (let i = 0; i < steps; i++) {
    const bx = x + i * stepW + stepW / 2;
    const by = fy - (i + 1) * stepH;
    out.push(line(bx, by, bx, by - 150, C.navy, 5));
    if (i % 2 === 0) out.push(scroll(bx + stepW / 2 - 8, by - 70, 12, C.navy, 3.5));
  }
  out.push(line(x + stepW / 2 - 20, fy - stepH - 160, x + steps * stepW, fy - steps * stepH - 160, C.navy, 12));
  return out.join('');
}

// ---------- blueprint ----------
function blueprintBg(w, h) {
  const out = [r(0, 0, w, h, C.navy)];
  for (let x = 0; x < w; x += 40) out.push(line(x, 0, x, h, '#FFFFFF', x % 200 === 0 ? 1.2 : 0.6, `opacity="${x % 200 === 0 ? 0.12 : 0.06}"`));
  for (let y = 0; y < h; y += 40) out.push(line(0, y, w, y, '#FFFFFF', y % 200 === 0 ? 1.2 : 0.6, `opacity="${y % 200 === 0 ? 0.12 : 0.06}"`));
  return out.join('');
}

function dim(x1, y1, x2, y2, label, vertical = false) {
  const st = `stroke="#C9D3E6" stroke-width="2"`;
  const out = [`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st}/>`];
  if (vertical) {
    out.push(`<line x1="${x1 - 10}" y1="${y1}" x2="${x1 + 10}" y2="${y1}" ${st}/><line x1="${x2 - 10}" y1="${y2}" x2="${x2 + 10}" y2="${y2}" ${st}/>`);
    out.push(`<text x="${x1 - 16}" y="${(y1 + y2) / 2}" fill="#C9D3E6" font-family="Inter, Arial, sans-serif" font-size="22" text-anchor="end" dominant-baseline="middle">${label}</text>`);
  } else {
    out.push(`<line x1="${x1}" y1="${y1 - 10}" x2="${x1}" y2="${y1 + 10}" ${st}/><line x1="${x2}" y1="${y2 - 10}" x2="${x2}" y2="${y2 + 10}" ${st}/>`);
    out.push(`<text x="${(x1 + x2) / 2}" y="${y1 + 34}" fill="#C9D3E6" font-family="Inter, Arial, sans-serif" font-size="22" text-anchor="middle">${label}</text>`);
  }
  return out.join('');
}

/** Line-art stool (white strokes) for the blueprint scenes. */
function stoolSketch(cx, fy, s = 1, kind = 'square') {
  const st = `stroke="#FFFFFF" stroke-width="${3 * s}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  if (kind === 'square') {
    const seatY = fy - 262 * s, half = 58 * s, dx = 16 * s, dy = 12 * s;
    return [
      `<path d="M${cx - half} ${fy} V${seatY} M${cx + half} ${fy} V${seatY} M${cx - half + dx} ${fy - dy} V${seatY - dy} M${cx + half + dx} ${fy - dy} V${seatY - dy}" ${st}/>`,
      `<path d="M${cx - half} ${fy - 92 * s} H${cx + half} L${cx + half + dx} ${fy - 92 * s - dy} H${cx - half + dx} Z" ${st}/>`,
      `<rect x="${cx - half - 8 * s}" y="${seatY - 26 * s}" width="${2 * half + 16 * s + dx}" height="${24 * s}" rx="${7 * s}" ${st}/>`,
    ].join('');
  }
  const sy = fy - 250 * s;
  return [
    `<path d="M${cx - 44 * s} ${sy + 8 * s} L${cx - 66 * s} ${fy} M${cx + 44 * s} ${sy + 8 * s} L${cx + 66 * s} ${fy} M${cx - 34 * s} ${sy} L${cx - 52 * s} ${fy - 8 * s} M${cx + 34 * s} ${sy} L${cx + 52 * s} ${fy - 8 * s}" ${st}/>`,
    `<ellipse cx="${cx}" cy="${fy - 86 * s}" rx="${58 * s}" ry="${13 * s}" ${st}/>`,
    `<ellipse cx="${cx}" cy="${sy}" rx="${66 * s}" ry="${16 * s}" ${st}/>`,
    `<path d="M${cx - 46 * s} ${sy} L${cx - 54 * s} ${sy - 118 * s} M${cx + 46 * s} ${sy} L${cx + 54 * s} ${sy - 118 * s} M${cx - 66 * s} ${sy - 112 * s} Q${cx} ${sy - 146 * s} ${cx + 66 * s} ${sy - 112 * s} L${cx + 62 * s} ${sy - 90 * s} Q${cx} ${sy - 120 * s} ${cx - 62 * s} ${sy - 90 * s} Z" ${st}/>`,
  ].join('');
}

function tools(x, y) {
  // a small set of workshop tools hanging on a pegboard
  return [
    r(x, y, 360, 220, C.panel, `rx="6" stroke="${C.slate3}" stroke-width="2"`),
    ...Array.from({ length: 8 }, (_, i) => Array.from({ length: 5 }, (_, j) => `<circle cx="${x + 24 + i * 44}" cy="${y + 22 + j * 44}" r="3" fill="${C.slate2}"/>`).join('')),
    // hammer
    r(x + 46, y + 40, 10, 130, C.slate), r(x + 26, y + 32, 50, 22, C.navy, 'rx="4"'),
    // wrench
    r(x + 120, y + 50, 12, 120, C.navy2, 'rx="6"'), `<circle cx="${x + 126}" cy="${y + 48}" r="18" fill="none" stroke="${C.navy2}" stroke-width="10"/>`,
    // square
    p(`M${x + 190} ${y + 40} h16 v110 h70 v16 h-86 Z`, C.slate),
    // saw-ish
    p(`M${x + 290} ${y + 40} h22 v24 l20 100 h-60 l18 -100 Z`, C.navy),
  ].join('');
}

function workbench(x, fy, w) {
  return [
    ell(x + w / 2, fy + 4, w / 2 + 10, 12, C.navy, 'opacity="0.08"'),
    r(x, fy - 230, w, 30, C.navy2, 'rx="4"'),
    line(x + 30, fy - 200, x + 30, fy, C.navy, 14), line(x + w - 30, fy - 200, x + w - 30, fy, C.navy, 14),
    line(x + 30, fy - 70, x + w - 30, fy - 70, C.navy, 10),
  ].join('');
}

// ---------- scene wrapper ----------
const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" preserveAspectRatio="xMidYMid slice">\n<title>${title}</title>\n${body}\n</svg>\n`;

const scenes = {
  // Home hero, 3:1. Words sit bottom-centre over the floor on desktop; on phones the image is a centre crop.
  'home-hero': () => {
    const W = 2400, H = 800, F = 640;
    return svg(W, H, [
      room(W, H, F),
      windowPane(120, 120, 280, 380, 2, 3),
      plant(500, F + 30, 1.05),
      stoolBack(700, F + 40, 1.1, { seat: C.navy }),
      art(470, 90, 150, 190),
      art(820, 130, 120, 160),
      pendant(1800, 0, 150, 1.1, 230),
      pendant(2080, 0, 150, 1.1, 230),
      island(1640, F + 20, 600, 380),
      counterProps(1720, F - 360),
      stoolSquare(1720, F + 60, 1.12),
      stoolSquare(1930, F + 60, 1.12),
      stoolSquare(2140, F + 60, 1.12),
      plant(2320, F + 40, 0.9),
    ].join(''), 'Kitchen island with navy bar stools');
  },

  // Furniture department banner (wide, also used as a small header tile).
  'dept-furniture': () => {
    const W = 2400, H = 900, F = 700;
    return svg(W, H, [
      room(W, H, F),
      windowPane(1840, 130, 360, 430, 3, 3),
      shelf(260, 300, 420),
      art(330, 360, 220, 160),
      pendant(1200, 0, 170, 1.2, 280),
      rug(1200, F + 110, 520, 44),
      stoolBack(930, F + 110, 1.1),
      barTable(1200, F + 100, 1.15),
      stoolBack(1470, F + 110, 1.1),
      stoolCone(700, F + 120, 1.05),
      plant(1720, F + 110, 1.0),
    ].join(''), 'Bar table with backrest stools');
  },

  // Architectural ironwork department banner.
  'dept-ironwork': () => {
    const W = 2400, H = 900, F = 720;
    return svg(W, H, [
      room(W, H, F),
      critalArch(220, 110, 380, 600),
      critalArch(1820, 110, 380, 600),
      gate(860, 230, 680, 490),
      plant(700, F + 60, 0.95),
      plant(1700, F + 60, 0.95),
    ].join(''), 'Steel arched windows and a wrought-iron gate');
  },

  // "Need a custom design?" promo: a blueprint of a stool.
  // "Need a custom design?" promo. The strip is ~2:1 on phones and ~6:1 on desktop, so the drawing stays small,
  // in the middle band (y 190-410) and the middle third, where neither crop reaches and the words do not sit.
  'custom-blueprint': () => {
    const W = 1600, H = 600;
    return svg(W, H, [
      blueprintBg(W, H),
      `<g opacity="0.6">`,
      stoolSketch(690, 405, 0.58, 'square'),
      dim(640, 418, 738, 418, '60 cm'),
      dim(610, 405, 610, 238, '90 cm', true),
      stoolSketch(900, 405, 0.58, 'back'),
      `<circle cx="900" cy="230" r="54" fill="none" stroke="#C9D3E6" stroke-width="2" stroke-dasharray="6 8" opacity="0.6"/>`,
      '</g>',
    ].join(''), 'Blueprint drawing of a bar stool');
  },

  // Wide blueprint used behind the custom-request page heading.
  'custom-request-hero': () => {
    const W = 2400, H = 900;
    return svg(W, H, [
      blueprintBg(W, H),
      stoolSketch(380, 800, 1.6, 'back'),
      dim(250, 840, 520, 840, '45 cm'),
      stoolSketch(2020, 800, 1.6, 'square'),
      dim(2160, 800, 2160, 380, '90 cm', true),
      `<path d="M1700 220 h220 v160 h-220 Z M1720 240 h180 v120 h-180 Z" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.5"/>`,
      `<path d="M620 160 h200 M620 200 h140 M620 240 h170" stroke="#FFFFFF" stroke-width="3" opacity="0.25"/>`,
    ].join(''), 'Blueprints of custom bar stools');
  },

  // About hero: full-bleed, words over the middle with a dark gradient.
  'about-hero': () => {
    const W = 2400, H = 1200, F = 920;
    return svg(W, H, [
      room(W, H, F),
      windowPane(160, 160, 420, 560, 3, 4),
      plant(720, F + 60, 1.3),
      pendant(1500, 0, 260, 1.3, 300),
      pendant(1860, 0, 260, 1.3, 300),
      island(1300, F + 40, 820, 430),
      counterProps(1400, F - 390),
      stoolSquare(1440, F + 110, 1.35),
      stoolSquare(1720, F + 110, 1.35),
      stoolSquare(2000, F + 110, 1.35),
      stoolCone(1000, F + 120, 1.3),
    ].join(''), 'A bright kitchen with navy bar stools');
  },

  // About story: the workshop.
  'about-story': () => {
    const W = 1200, H = 1000, F = 800;
    return svg(W, H, [
      room(W, H, F),
      tools(120, 220),
      windowPane(720, 160, 320, 360, 2, 3),
      workbench(120, F + 40, 560),
      stoolSketchSolid(400, F - 190, 0.8),
      stoolSquare(880, F + 80, 1.1),
      pendant(400, 0, 120, 1, 200),
    ].join(''), 'The workshop where each stool is welded');
  },

  'about-furniture': () => {
    const W = 1200, H = 900, F = 700;
    return svg(W, H, [
      room(W, H, F),
      art(130, 180, 200, 250),
      pendant(640, 0, 160, 1.1, 240),
      rug(640, F + 90, 400, 40),
      stoolBack(400, F + 100, 1.05),
      barTable(640, F + 90, 1.05),
      stoolBack(880, F + 100, 1.05),
      plant(1080, F + 90, 0.9),
    ].join(''), 'Bar table and stools');
  },

  'about-wood-iron': () => {
    const W = 1200, H = 900, F = 700;
    return svg(W, H, [
      room(W, H, F),
      island(140, F + 30, 920, 290),
      counterProps(220, F - 260),
      stoolSquare(330, F + 100, 1.1, { seat: C.slate }),
      stoolSquare(600, F + 100, 1.1, { seat: C.slate }),
      stoolSquare(870, F + 100, 1.1, { seat: C.slate }),
      pendant(460, 0, 120, 1, 180),
      pendant(760, 0, 120, 1, 180),
    ].join(''), 'Square-frame stools at a counter');
  },

  'about-iron': () => {
    const W = 1200, H = 900, F = 720;
    return svg(W, H, [room(W, H, F), gate(240, 200, 720, 520), plant(1080, F + 60, 0.9)].join(''), 'A wrought-iron gate');
  },

  // Tall half-width panels.
  'about-warm': () => {
    const W = 1200, H = 1400, F = 1100;
    return svg(W, H, [
      room(W, H, F),
      windowPane(620, 220, 380, 560, 2, 4),
      art(160, 300, 260, 320),
      pendant(420, 0, 300, 1.2, 300),
      stoolCone(420, F + 140, 1.6),
      plant(920, F + 120, 1.4),
    ].join(''), 'A cosy corner with a wire bar stool');
  },

  'about-ironwork': () => {
    const W = 1200, H = 1400, F = 1150;
    return svg(W, H, [room(W, H, F), critalArch(280, 160, 640, 980), plant(1050, F + 80, 1.1), stoolSquare(170, F + 120, 1.2)].join(''), 'An arched steel window');
  },

  // Contact hero: a showroom row.
  'contact-hero': () => {
    const W = 2400, H = 1000, F = 780;
    const out = [room(W, H, F), windowPane(160, 140, 340, 480, 2, 3), windowPane(1900, 140, 340, 480, 2, 3)];
    out.push(r(620, F - 30, 1160, 40, C.white, `stroke="${C.slate3}" stroke-width="2"`));
    const kinds = [stoolBack, stoolSquare, stoolCone, stoolSquare, stoolBack];
    kinds.forEach((fn, i) => out.push(fn(760 + i * 220, F - 30, 1.05, { seat: i === 2 ? C.white : i % 2 ? C.white : C.navy })));
    out.push(plant(560, F + 80, 1.1), plant(1840, F + 80, 1.1));
    return svg(W, H, out.join(''), 'Showroom with a row of bar stools');
  },

  // Contact "luxury": one stool on a podium.
  'contact-feature': () => {
    const W = 1200, H = 1000, F = 820;
    return svg(W, H, [
      room(W, H, F),
      `<circle cx="600" cy="430" r="330" fill="${C.white}" opacity="0.7"/>`,
      ell(600, F - 10, 260, 36, C.white, `stroke="${C.slate3}" stroke-width="2"`),
      r(340, F - 10, 520, 60, C.white),
      ell(600, F + 50, 260, 36, C.panel),
      stoolBack(600, F - 14, 1.6),
      pendant(600, 0, 60, 1, 200),
    ].join(''), 'A single bar stool on a podium');
  },

  // Portfolio hero: a gallery wall of finished projects.
  'portfolio-hero': () => {
    const W = 2400, H = 900, F = 760;
    const out = [room(W, H, F)];
    const frames = [[260, 170, 300, 380], [620, 240, 240, 300], [920, 150, 360, 450], [1340, 230, 260, 320], [1660, 180, 320, 400], [2040, 250, 220, 280]];
    frames.forEach(([x, y, w, h], i) => {
      out.push(r(x, y, w, h, C.navy, 'rx="3"'), r(x + 14, y + 14, w - 28, h - 28, '#E7ECF2'));
      const cx = x + w / 2, fy = y + h - 30, s = (h - 60) / 420;
      out.push(r(x + 14, fy, w - 28, y + h - 14 - fy, C.floor));
      out.push([stoolSquare, stoolBack, stoolCone][i % 3](cx, fy, s));
    });
    out.push(plant(140, F + 70, 1.0), plant(2300, F + 70, 1.0));
    return svg(W, H, out.join(''), 'Gallery of finished bar stool projects');
  },

  // Order-confirmation watermark.
  'watermark': () => {
    const W = 600, H = 600;
    return svg(W, H, `<g opacity="0.9">${stoolSketchNavy(300, 570, 1.35)}</g>`, 'Bar stool line drawing');
  },

  // Product-list promo tile (new arrivals).
  'new-arrivals': () => {
    const W = 1200, H = 600, F = 470;
    return svg(W, H, [
      room(W, H, F),
      pendant(600, 0, 60, 1, 220),
      stoolSquare(380, F + 80, 1.0),
      stoolBack(600, F + 80, 1.0),
      stoolCone(820, F + 80, 1.0),
    ].join(''), 'New bar stools');
  },

  // ---------- phone compositions (served through <picture> under 768px) ----------
  // Home hero on a phone: a ~1.7:1 strip with the words underneath, so the whole scene can fill the frame.
  'home-hero-mobile': () => {
    const W = 1200, H = 700, F = 560;
    return svg(W, H, [
      room(W, H, F),
      art(70, 90, 150, 190),
      plant(150, F + 40, 0.9),
      stoolBack(360, F + 60, 1.0),
      pendant(760, 0, 90, 1, 200),
      pendant(990, 0, 90, 1, 200),
      island(640, F + 20, 470, 340),
      counterProps(690, F - 320),
      stoolSquare(740, F + 70, 1.0),
      stoolSquare(960, F + 70, 1.0),
    ].join(''), 'Kitchen island with navy bar stools');
  },

  // Header tiles on phones (~2:1, label in the bottom corner over a dark fade).
  'dept-furniture-tile': () => {
    const W = 800, H = 420, F = 340;
    return svg(W, H, [
      room(W, H, F),
      pendant(400, 0, 20, 0.8, 200),
      stoolBack(230, F + 50, 0.82),
      barTable(400, F + 45, 0.82),
      stoolBack(570, F + 50, 0.82),
      plant(720, F + 50, 0.7),
    ].join(''), 'Bar table with backrest stools');
  },

  'dept-ironwork-tile': () => {
    const W = 800, H = 420, F = 360;
    return svg(W, H, [room(W, H, F), critalArch(40, 40, 150, 320), gate(250, 110, 300, 250), critalArch(610, 40, 150, 320)].join(''), 'Steel arched windows and a wrought-iron gate');
  },

  // Department banners as 4:3 cards on phones; the words sit in the lower half under a dark fade.
  'dept-furniture-mobile': () => {
    const W = 1200, H = 900, F = 560;
    return svg(W, H, [
      room(W, H, F),
      pendant(600, 0, 40, 1, 240),
      stoolBack(330, F + 70, 1.05),
      barTable(600, F + 60, 1.05),
      stoolBack(870, F + 70, 1.05),
      stoolCone(1090, F + 80, 0.9),
      plant(110, F + 70, 0.9),
    ].join(''), 'Bar table with backrest stools');
  },

  'dept-ironwork-mobile': () => {
    const W = 1200, H = 900, F = 620;
    return svg(W, H, [room(W, H, F), critalArch(60, 60, 260, 560), gate(400, 200, 400, 420), critalArch(880, 60, 260, 560)].join(''), 'Steel arched windows and a wrought-iron gate');
  },

  // About hero on phones: a tall frame (85vh) with the words centred over a full scrim.
  'about-hero-mobile': () => {
    const W = 900, H = 1600, F = 1250;
    return svg(W, H, [
      room(W, H, F),
      windowPane(90, 160, 300, 440, 2, 3),
      art(520, 200, 240, 300),
      pendant(330, 0, 640, 1.1, 280),
      pendant(600, 0, 640, 1.1, 280),
      island(160, F + 30, 600, 380),
      counterProps(230, F - 350),
      stoolSquare(280, F + 110, 1.15),
      stoolSquare(520, F + 110, 1.15),
      stoolCone(780, F + 130, 1.0),
    ].join(''), 'A bright kitchen with navy bar stools');
  },

  // Contact hero on phones (70vh, words centred over a scrim).
  'contact-hero-mobile': () => {
    const W = 900, H = 1400, F = 1080;
    return svg(W, H, [
      room(W, H, F),
      windowPane(110, 180, 260, 420, 2, 3),
      windowPane(530, 180, 260, 420, 2, 3),
      r(90, F - 30, 720, 40, C.white, `stroke="${C.slate3}" stroke-width="2"`),
      stoolBack(240, F - 30, 1.15),
      stoolCone(450, F - 30, 1.15),
      stoolSquare(660, F - 30, 1.15),
    ].join(''), 'Showroom with a row of bar stools');
  },

  'portfolio-hero-mobile': () => {
    const W = 1200, H = 840, F = 740;
    const out = [room(W, H, F)];
    [[120, 120, 280, 360], [460, 80, 280, 400], [800, 140, 280, 340]].forEach(([x, y, w, h], i) => {
      out.push(r(x, y, w, h, C.navy, 'rx="3"'), r(x + 14, y + 14, w - 28, h - 28, '#E7ECF2'));
      const cx = x + w / 2, fy = y + h - 30, s = (h - 60) / 420;
      out.push(r(x + 14, fy, w - 28, y + h - 14 - fy, C.floor));
      out.push([stoolSquare, stoolBack, stoolCone][i](cx, fy, s));
    });
    return svg(W, H, out.join(''), 'Gallery of finished bar stool projects');
  },

  'custom-request-hero-mobile': () => {
    const W = 1200, H = 840;
    return svg(W, H, [
      blueprintBg(W, H),
      stoolSketch(230, 760, 1.25, 'back'),
      dim(130, 790, 330, 790, '45 cm'),
      stoolSketch(950, 760, 1.25, 'square'),
      dim(1080, 760, 1080, 430, '90 cm', true),
    ].join(''), 'Blueprints of custom bar stools');
  },
};

function stoolSketchSolid(cx, fy, s) {
  // half-built frame on the workbench: navy lines, no cushion
  const seatY = fy - 262 * s, half = 58 * s;
  const st = `stroke="${C.navy}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"`;
  return `<path d="M${cx - half} ${fy} V${seatY} H${cx + half} V${fy} M${cx - half} ${fy - 92 * s} H${cx + half}" ${st}/>` +
    `<circle cx="${cx + half}" cy="${seatY}" r="${14 * s}" fill="#FFFFFF" opacity="0.9"/>` +
    `<circle cx="${cx + half}" cy="${seatY}" r="${30 * s}" fill="#FFFFFF" opacity="0.35"/>`;
}

function stoolSketchNavy(cx, fy, s) {
  return stoolSketch(cx, fy, s, 'back').replace(/#FFFFFF/g, C.navy);
}

fs.mkdirSync(OUT, { recursive: true });
for (const [name, fn] of Object.entries(scenes)) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), fn());
  console.log('wrote', `${name}.svg`);
}
