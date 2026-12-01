// 조합ONE(조합원) — 「우리 단지 미래 모습」 상상도 만들기 (2026-12-01)
// 동 수·층수 같은 몇 가지 숫자로 동 배치를 잡고, PM 가설계의 투시도 부품(pm/모듈/사업수지/투시도.js)으로
// ① 해 질 녘 투시도 ② 위에서 본 배치도(동 번호·층수)를 그림. 그리는 일은 모두 이 기기 안에서 함.
// 바닥은 위성 사진이 아니라 지어낸 도시 바닥이므로 실제 주변과 다름 → 그림마다 「상상도」 표시를 넣음.
const PM = new URL('pm/모듈/사업수지/투시도.js', document.baseURI).href;
const rnd = (seed) => { let s = seed || 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 동 배치: 판상(긴 면이 남쪽) / 탑상 / 섞기, 엇갈림 / 나란히, 뒤쪽(북쪽) 줄을 높게
export function layout(p) {
  const n = clamp(Math.round(+p.n || 8), 1, 40), fl = clamp(Math.round(+p.fl || 25), 5, 60), flh = 2.9, R = rnd(p.seed || 5);
  const typ = p.typ === 'tow' ? 'tow' : p.typ === 'mix' ? 'mix' : 'pan', stag = p.lay !== 'grid', step = p.step !== false;
  const isT = (i) => typ === 'tow' || (typ === 'mix' && i % 3 === 1);
  const SZ = (t) => (t ? [27, 27] : [52, 15]);
  const H = fl * flh, wMax = typ === 'pan' ? 52 : typ === 'tow' ? 27 : 52, dMax = typ === 'pan' ? 15 : 27;
  const colP = wMax + (typ === 'tow' ? 24 : 20), rowP = dMax + Math.max(26, 0.5 * H);
  let cols = clamp(Math.round(Math.sqrt(1.35 * n * rowP / colP)), 1, n);
  const rows = Math.ceil(n / cols); cols = Math.ceil(n / rows);
  const B = []; let k = 0;
  for (let r = 0; r < rows; r++) {
    const inRow = Math.min(cols, n - k), sh = stag && r % 2 ? colP / 2 : 0, x0 = -((inRow - 1) * colP) / 2 + sh - (stag && rows > 1 ? colP / 4 : 0);
    for (let c = 0; c < inRow; c++, k++) {
      const t = isT(k), s = SZ(t);
      let f = fl;
      if (step && rows > 1) f = fl * (1 - 0.3 * r / (rows - 1)); // r=0 북쪽(뒤)이 가장 높음
      if (step && inRow > 2 && (c === 0 || c === inRow - 1)) f -= 1 + Math.round(R() * 2); // 양 끝 동은 조금 낮게
      f = clamp(Math.round(f + (step ? (R() - 0.5) * 2 : 0)), 5, fl);
      B.push({ x: x0 + c * colP, y: -((rows - 1) * rowP) / 2 + r * rowP, w: s[0], d: s[1], f, t });
    }
  }
  if (!B.some((b) => b.f === fl)) B[Math.floor(B.length / 2)].f = fl;
  // 터 크기: 동 둘레 + 띄울 거리 18m. 대지 면적을 넣었으면 그만큼 벌림 (좁으면 그대로 두고 알림)
  let minX = Math.min(...B.map((b) => b.x - b.w / 2)) - 18, maxX = Math.max(...B.map((b) => b.x + b.w / 2)) + 18,
    minY = Math.min(...B.map((b) => b.y - b.d / 2)) - 18, maxY = Math.max(...B.map((b) => b.y + b.d / 2)) + 18;
  const park = !!p.park, PW = 36;
  let sw = maxX - minX + (park ? PW : 0), sd = maxY - minY, kk = 1, tight = false;
  const area = +String(p.area || '').replace(/[^\d.]/g, '') || 0;
  if (area > 0) { const a0 = sw * sd; if (area >= a0) kk = Math.min(1.8, Math.sqrt(area / a0)); else tight = true; }
  if (kk > 1) { B.forEach((b) => { b.x *= kk; b.y *= kk; }); minX *= kk; maxX *= kk; minY *= kk; maxY *= kk; sw = maxX - minX + (park ? PW : 0); sd = maxY - minY; }
  const cx = (minX + maxX + (park ? PW : 0)) / 2, cy = (minY + maxY) / 2; // 터 가운데를 0으로
  B.forEach((b) => { b.x -= cx; b.y -= cy; });
  const site = [[-sw / 2, -sd / 2], [sw / 2, -sd / 2], [sw / 2, sd / 2], [-sw / 2, sd / 2]];
  const strip = park ? [[sw / 2 - PW, -sd / 2], [sw / 2, -sd / 2], [sw / 2, sd / 2], [sw / 2 - PW, sd / 2]] : null;
  return { B, site, strip, sw, sd, fl, flh, n, tight, area: Math.round(sw * sd), flMin: Math.min(...B.map((b) => b.f)) };
}

// 지어낸 도시 바닥 (어두운 지붕·밝은 도로 — 투시도는 밝은 곳에 불빛을 얹음)
function ground(L, M, mpp, seed) {
  const R = rnd(seed || 3), Wm = L.sw + 2 * M, Hm = L.sd + 2 * M, W = Math.ceil(Wm / mpp), H = Math.ceil(Hm / mpp);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), px = (m) => m / mpp;
  g.fillStyle = '#585c61'; g.fillRect(0, 0, W, H);
  const cuts = (len) => { const a = [0]; let x = 0; while (x < len) { x += 85 + R() * 70; a.push(x); } return a; };
  const xs = cuts(Wm), ys = cuts(Hm), sx = M, sy = M, pad = 26; // 터 자리 (둘레 도로 포함)
  const inSite = (x0, y0, x1, y1) => x1 > sx - pad && x0 < sx + L.sw + pad && y1 > sy - pad && y0 < sy + L.sd + pad;
  const RC = ['#6f7379', '#7d7b77', '#63676d', '#8a8781', '#727068', '#5e6166', '#9a968e'];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const x0 = xs[i] + 7, x1 = xs[i + 1] - 7, y0 = ys[j] + 7, y1 = ys[j + 1] - 7; if (x1 - x0 < 10 || y1 - y0 < 10) continue;
    if (inSite(x0, y0, x1, y1)) continue;
    g.fillStyle = '#4f5257'; g.fillRect(px(x0), px(y0), px(x1 - x0), px(y1 - y0));
    if (R() < 0.1) { g.fillStyle = '#495a3d'; g.fillRect(px(x0), px(y0), px(x1 - x0), px(y1 - y0)); for (let n = 0; n < 40; n++) { g.fillStyle = 'rgba(40,62,36,.7)'; g.beginPath(); g.arc(px(x0 + R() * (x1 - x0)), px(y0 + R() * (y1 - y0)), px(2 + R() * 3), 0, 7); g.fill(); } continue; }
    let y = y0 + 2; while (y < y1 - 6) { const h = Math.min(y1 - 2 - y, 10 + R() * 22); let x = x0 + 2; while (x < x1 - 6) { const w = Math.min(x1 - 2 - x, 9 + R() * 26); if (R() < 0.85) { g.fillStyle = RC[Math.floor(R() * RC.length)]; g.fillRect(px(x), px(y), px(w - 2), px(h - 2)); if (R() < 0.25) { g.fillStyle = 'rgba(210,206,196,.55)'; g.fillRect(px(x + 1), px(y + 1), px((w - 4) * 0.5), px(2)); } } x += w; } y += h; }
  }
  g.fillStyle = '#b3b3ae'; xs.forEach((x) => g.fillRect(px(x - 5), 0, px(10), H)); ys.forEach((y) => g.fillRect(0, px(y - 5), W, px(10)));
  g.fillStyle = 'rgba(240,230,190,.55)'; xs.forEach((x) => { for (let y = 0; y < Hm; y += 9) g.fillRect(px(x - 0.2), px(y), px(0.4), px(4)); }); ys.forEach((y) => { for (let x = 0; x < Wm; x += 9) g.fillRect(px(x), px(y - 0.2), px(4), px(0.4)); });
  g.fillStyle = '#6a6c70'; g.fillRect(px(sx - pad), px(sy - pad), px(L.sw + 2 * pad), px(L.sd + 2 * pad));
  return { img: c.toDataURL('image/jpeg', 0.85), W, H };
}

// 투시도 부품에 넘길 자료
export function data(L, seed) {
  const M = 230, ext = Math.max(L.sw, L.sd) + 2 * M, mpp = ext > 1500 ? 1 : 0.6, G = ground(L, M, mpp, seed);
  const P = (q) => [(q[0] + L.sw / 2 + M) / mpp, (q[1] + L.sd / 2 + M) / mpp];
  const bld = L.B.map((b) => ({ q: [[b.x - b.w / 2, b.y - b.d / 2], [b.x + b.w / 2, b.y - b.d / 2], [b.x + b.w / 2, b.y + b.d / 2], [b.x - b.w / 2, b.y + b.d / 2]].map(P), f: b.f }));
  return { img: G.img, W: G.W, H: G.H, mpp, flh: L.flh, zones: [L.site.map(P)], strips: L.strip ? [L.strip.map(P)] : [], bld };
}

const FONT = '"Noto Sans KR","Malgun Gothic",sans-serif';
export function stamp(c, txt) { // 오른쪽 아래 「상상도」 표시
  const g = c.getContext('2d'), s = Math.round(c.width / 70); g.font = '600 ' + s + 'px ' + FONT; const w = g.measureText(txt).width + s * 1.4;
  g.fillStyle = 'rgba(8,14,24,.55)'; g.fillRect(c.width - w - s, c.height - s * 2.6, w, s * 1.8); g.fillStyle = 'rgba(255,255,255,.92)'; g.textBaseline = 'middle'; g.fillText(txt, c.width - w - s + s * 0.7, c.height - s * 1.7);
}
function shrink(c, w) { const h = Math.round(c.height * w / c.width), o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return o; }
const blob = (c, q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q || 0.84));

// 배치도에 동 번호·층수·방위·축척
export function labels(c, first) {
  const g = c.getContext('2d'), s = Math.round(c.width / 62);
  (c.lab || []).forEach((p, i) => {
    const t1 = ((first || 101) + i) + '동', t2 = p[2] + '층'; g.font = '700 ' + s + 'px ' + FONT; const w1 = g.measureText(t1).width; g.font = '500 ' + Math.round(s * 0.78) + 'px ' + FONT; const w2 = g.measureText(t2).width;
    const w = Math.max(w1, w2) + s * 0.9, h = s * 2.3, x = p[0] - w / 2, y = p[1] - h / 2;
    g.fillStyle = 'rgba(17,31,44,.86)'; g.fillRect(x, y, w, h); g.fillStyle = '#d9a441'; g.fillRect(x, y, w, Math.max(2, s * 0.12));
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + s + 'px ' + FONT; g.fillText(t1, p[0], y + h * 0.36); g.font = '500 ' + Math.round(s * 0.78) + 'px ' + FONT; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(t2, p[0], y + h * 0.74);
  });
  g.textAlign = 'left';
  const cx = c.width - s * 3, cy = s * 3.2; g.save(); g.translate(cx, cy); g.rotate((c.north || 0) * Math.PI / 180);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, s * 1.6, 0, 7); g.fill(); g.fillStyle = '#1b2a38'; g.beginPath(); g.moveTo(0, -s * 1.25); g.lineTo(s * 0.55, s * 0.6); g.lineTo(0, s * 0.25); g.lineTo(-s * 0.55, s * 0.6); g.closePath(); g.fill();
  g.restore(); g.fillStyle = '#1b2a38'; g.font = '700 ' + Math.round(s * 0.85) + 'px ' + FONT; g.textAlign = 'center'; g.fillText('북', cx, cy + s * 2.5); g.textAlign = 'left';
  if (c.mpx) { const m = 50, len = m / c.mpx, x = s * 1.5, y = c.height - s * 1.6; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - s * 0.4, y - s * 1.5, len + s * 3.6, s * 2.2); g.fillStyle = '#1b2a38'; g.fillRect(x, y - s * 0.25, len, s * 0.25); g.fillRect(x, y - s * 0.7, 2, s * 0.7); g.fillRect(x + len - 2, y - s * 0.7, 2, s * 0.7); g.font = '600 ' + Math.round(s * 0.75) + 'px ' + FONT; g.fillText(m + 'm', x + len + s * 0.4, y - s * 0.2); }
}

// 만들기: p = {n, fl, typ, lay, step, park, area, seed, first(첫 동 번호)} → 그림 3장(Blob)과 숫자
export async function make(p, onp) {
  onp = onp || (() => {});
  const L = layout(p), D = data(L, p.seed), M = await import(PM), first = Math.round(+p.first) || 101;
  onp('해 질 녘 투시도를 그리는 중… (10~30초)');
  const V = p.view || {}, dusk = await M.make(D, { w: 2000, h: 1400, seed: p.seed || 11, d: V.d || 1.6, el: V.el || 17, az: V.az == null ? 24 : V.az, ty: V.ty || Math.round(L.fl * L.flh * 0.33), fov: V.fov || 40 });
  stamp(dusk, '상상도 · 실제 설계와 다를 수 있음');
  onp('위에서 본 배치도를 그리는 중…');
  const plan = await M.make(D, { w: 2000, h: 1150, plan: 1, seed: p.seed || 11 });
  labels(plan, first); stamp(plan, '배치 상상도 · 실제 설계와 다를 수 있음');
  onp('그림을 줄이는 중…');
  return { dusk: await blob(dusk, 0.84), sm: await blob(shrink(dusk, 960), 0.8), plan: await blob(plan, 0.84),
    st: { n: L.n, fl: L.fl, flMin: L.flMin, area: L.area, tight: L.tight, typ: p.typ || 'pan' } };
}
