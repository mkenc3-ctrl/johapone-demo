/* 조합ONE(조합원) — 그림 지도(SVG) 입체 보기
   공개 화면 전국·시·군·구 지도를 숫자만큼 솟은 입체 지도로 보여 줌. three.js는 처음 「입체」를 누를 때만 불러옴.
   MAP3D.svg(상자, svg, {pick(kind, code), tip(제목) → html, acc: 강조색})
   - 지역(path)에는 data-sd 또는 data-sg, data-n(숫자), fill(색), <title>이 있어야 함
   - 이름표(text)는 svg의 text를 그대로 옮김
   - 마우스: 끌면 돌림, 누르면 고름 / 휴대폰: 누르면 고름(화면 내리기는 그대로), 돌리기는 단추 */
(function () {
  var T0 = 'https://cdn.jsdelivr.net/npm/three@0.160.0', LIB = null;
  function lib() {
    if (!LIB) LIB = Promise.all([import(T0 + '/+esm'), import(T0 + '/examples/jsm/loaders/SVGLoader.js/+esm')]).then(function (r) { return { T: r[0], SVGLoader: r[1].SVGLoader }; });
    return LIB;
  }
  function okGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  var VIEW = { th: -0.16, ph: 0.72 }, GROWN = {}; // 돌린 각도는 다시 그려도 그대로
  var DEF = { th: -0.16, ph: 0.72 };

  function svg3d(box, svg, o) {
    o = o || {};
    if (!okGL()) return Promise.reject(new Error('이 기기에서는 입체 지도를 그릴 수 없습니다'));
    var r0 = svg.getBoundingClientRect(), Wd = Math.max(280, Math.round(box.clientWidth || r0.width)), Hd = Math.max(380, Math.min(560, Math.round(r0.height || 440)));
    var vb = svg.viewBox.baseVal, cx = vb.x + vb.width / 2, cy = vb.y + vb.height / 2, S = Math.max(vb.width, vb.height);
    var P = [].slice.call(svg.querySelectorAll('path[data-sd],path[data-sg]')).map(function (p) {
      var k = p.dataset.sg ? 'sg' : 'sd';
      return { el: p, kind: k, code: p.dataset[k], n: +p.dataset.n || 0, fill: p.getAttribute('fill') || '#ccc', on: p.classList.contains('on'), title: (p.querySelector('title') || {}).textContent || '' };
    });
    var TX = [].slice.call(svg.querySelectorAll('text')).map(function (t) {
      var k = t.dataset.sg ? 'sg' : 'sd';
      return { kind: k, code: t.dataset[k], x: +t.getAttribute('x'), y: +t.getAttribute('y'), cls: t.getAttribute('class') || '', html: [].slice.call(t.querySelectorAll('tspan')).map(function (s) { return '<span class="' + (s.getAttribute('class') || 'nm') + '">' + s.textContent + '</span>'; }).join('') || '<span class="nm">' + t.textContent + '</span>' };
    });
    var key = P.map(function (p) { return p.code; }).join(',');
    var wrap = document.createElement('div'); wrap.className = 'm3d'; wrap.style.height = Hd + 'px';
    wrap.innerHTML = '<div class="m3d-ld">입체 지도를 그리는 중…</div>';
    svg.style.display = 'none'; svg.parentNode.insertBefore(wrap, svg.nextSibling);
    var dead = false, api = { destroy: function () { dead = true; if (wrap.parentNode) wrap.parentNode.removeChild(wrap); svg.style.display = ''; } };
    return lib().then(function (L) {
      if (dead) return api;
      var T = L.T, mx = Math.max.apply(null, P.map(function (p) { return p.n; }).concat([1]));
      var hOf = function (n) { return n > 0 ? S * 0.014 + S * 0.2 * Math.sqrt(n / mx) : S * 0.006; };
      var ren = new T.WebGLRenderer({ antialias: true, alpha: true });
      ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); ren.setSize(Wd, Hd);
      var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, Wd / Hd, S * 0.05, S * 20);
      scene.add(new T.HemisphereLight(0xffffff, 0x8a8478, 1.15));
      var sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(-0.6 * S, 1.2 * S, 0.9 * S); scene.add(sun);
      var acc = new T.Color(o.acc || '#C2410C'), grp = new T.Group(); scene.add(grp);
      var ld = new L.SVGLoader(), M = [];
      P.forEach(function (p) {
        var data; try { data = ld.parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="' + p.el.getAttribute('d') + '"/></svg>'); } catch (e) { return; }
        var shapes = []; data.paths.forEach(function (sp) { shapes = shapes.concat(L.SVGLoader.createShapes(sp)); });
        if (!shapes.length) return;
        var h = hOf(p.n), g = new T.ExtrudeGeometry(shapes, { depth: h, bevelEnabled: false, curveSegments: 2 });
        g.translate(-cx, -cy, -h); // 가운데로, 땅(0)에서 위로 솟게
        var top = new T.Color(p.fill), side = top.clone().multiplyScalar(0.74);
        var mTop = new T.MeshBasicMaterial({ color: top }), mSide = new T.MeshLambertMaterial({ color: side });
        var mesh = new T.Mesh(g, [mTop, mSide]); mesh.rotation.x = Math.PI / 2; mesh.userData = p;
        // 윗면 테두리만 (옆면 세로줄은 그리지 않음 — 해안선이 줄무늬처럼 보이지 않게)
        var lp = [];
        shapes.forEach(function (sh) {
          [sh.getPoints()].concat(sh.holes.map(function (hl) { return hl.getPoints(); })).forEach(function (pts) {
            for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; lp.push(a.x - cx, a.y - cy, -h, b.x - cx, b.y - cy, -h); }
          });
        });
        var lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
        var eg = new T.LineSegments(lg, new T.LineBasicMaterial({ color: p.on ? acc : 0xffffff, transparent: !p.on, opacity: p.on ? 1 : 0.85 }));
        eg.renderOrder = p.on ? 3 : 2; mesh.add(eg); grp.add(mesh);
        p.h = h; p.mesh = mesh; p.top = top; p.mTop = mTop; p.mSide = mSide; p.side = side;
        if (p.on) { mTop.color = top.clone().lerp(new T.Color(0xffffff), 0.12); mesh.scale.z = 1.06; }
        M.push(mesh);
      });
      // 이름표
      var lay = document.createElement('div'); lay.className = 'm3d-lb';
      var byCode = {}; P.forEach(function (p) { byCode[p.kind + p.code] = p; });
      TX.forEach(function (t) { var d = document.createElement('div'); d.className = 'lb ' + t.cls; d.innerHTML = t.html; d.dataset.k = t.kind; d.dataset.c = t.code; lay.appendChild(d); t.el = d; t.p = byCode[t.kind + t.code]; });
      var ctl = document.createElement('div'); ctl.className = 'm3d-c';
      ctl.innerHTML = '<button type="button" data-r="-1" title="왼쪽으로 돌리기" aria-label="왼쪽으로 돌리기">↺</button><button type="button" data-r="1" title="오른쪽으로 돌리기" aria-label="오른쪽으로 돌리기">↻</button><button type="button" data-r="top" title="위에서 보기">위에서</button><button type="button" data-r="0" title="처음 모습으로">처음</button>';
      wrap.innerHTML = ''; wrap.appendChild(ren.domElement); wrap.appendChild(lay); wrap.appendChild(ctl);
      var hint = document.createElement('p'); hint.className = 'm3d-h'; hint.textContent = (matchMedia('(pointer:coarse)').matches ? '돌리기는 아래 단추 · ' : '끌어서 돌리기 · ') + '높이 = 구역 수'; wrap.appendChild(hint);
      var tgt = new T.Vector3(0, S * 0.04, 0), R = S * 1.5;
      function place() {
        var s = Math.sin(VIEW.ph);
        cam.position.set(tgt.x + R * s * Math.sin(VIEW.th), tgt.y + R * Math.cos(VIEW.ph), tgt.z + R * s * Math.cos(VIEW.th));
        cam.lookAt(tgt); cam.updateMatrixWorld();
      }
      var BX = new T.Box3().setFromObject(grp);
      function fit() { // 지도(솟은 높이까지) 귀퉁이가 화면 안에 들어오게 거리 맞춤
        var C = []; [BX.min.x, BX.max.x].forEach(function (a) { [BX.min.z, BX.max.z].forEach(function (b) { [0, BX.max.y].forEach(function (y) { C.push(new T.Vector3(a, y, b)); }); }); });
        tgt.set((BX.min.x + BX.max.x) / 2, BX.max.y * 0.18, (BX.min.z + BX.max.z) / 2);
        var lo = S * 0.3, hi = S * 6;
        for (var i = 0; i < 22; i++) {
          R = (lo + hi) / 2; place(); var m = 0;
          C.forEach(function (c) { var v = c.clone().project(cam); m = Math.max(m, Math.abs(v.x), Math.abs(v.y)); });
          if (m > 0.97) lo = R; else hi = R;
        }
        R = hi; place();
      }
      var v3 = new T.Vector3();
      function draw() {
        if (dead) return;
        ren.render(scene, cam);
        var used = [];
        TX.forEach(function (t) {
          var p = t.p, hh = p ? p.h * (p.mesh ? p.mesh.scale.z : 1) : 0;
          v3.set(t.x - cx, hh + S * 0.004, t.y - cy).project(cam);
          var x = (v3.x + 1) / 2 * Wd, y = (1 - v3.y) / 2 * Hd;
          t.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)';
        });
      }
      var raf = 0; function req() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
      fit();
      (function () { // 가로로 넓은 지도면 위아래 빈 곳을 줄임
        var C = []; [BX.min.x, BX.max.x].forEach(function (a) { [BX.min.z, BX.max.z].forEach(function (b) { [0, BX.max.y].forEach(function (y) { C.push(new T.Vector3(a, y, b).project(cam).y); }); }); });
        var span = (Math.max.apply(null, C) - Math.min.apply(null, C)) / 2;
        if (span < 0.85) { Hd = Math.max(300, Math.round(Hd * span / 0.9 + 24)); wrap.style.height = Hd + 'px'; ren.setSize(Wd, Hd); cam.aspect = Wd / Hd; cam.updateProjectionMatrix(); fit(); }
      })();
      // 처음 들어올 때만 솟아오름
      if (!GROWN[key]) {
        GROWN[key] = 1; var t0 = performance.now();
        M.forEach(function (m) { m.scale.z = 0.02; });
        (function grow(now) {
          if (dead) return; var k = Math.min(1, (now - t0) / 750), e = 1 - Math.pow(1 - k, 3);
          M.forEach(function (m) { m.scale.z = Math.max(0.02, e) * (m.userData.on ? 1.06 : 1); }); draw();
          if (k < 1) requestAnimationFrame(grow);
        })(t0);
      } else draw();
      // 돌리기·고르기
      var ray = new T.Raycaster(), ndc = new T.Vector2(), HOV = null, tip = document.getElementById('maptip');
      if (!tip) { tip = document.createElement('div'); tip.id = 'maptip'; document.body.appendChild(tip); }
      function hit(e) {
        var b = ren.domElement.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
        ray.setFromCamera(ndc, cam); var h = ray.intersectObjects(M, false)[0]; return h ? h.object : null;
      }
      function hov(m, e) {
        if (m !== HOV) {
          if (HOV) { var q = HOV.userData; q.mTop.color.copy(q.on ? q.top.clone().lerp(new T.Color(0xffffff), 0.12) : q.top); HOV.scale.z = q.on ? 1.06 : 1; }
          HOV = m;
          if (m) { var p = m.userData; p.mTop.color.copy(p.top.clone().lerp(new T.Color(0xffffff), 0.22)); m.scale.z = 1.1; }
          ren.domElement.style.cursor = m ? 'pointer' : drag ? 'grabbing' : 'grab'; req();
        }
        if (m && e && o.tip) { tip.innerHTML = o.tip(m.userData.title, m.userData); tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; }
        else tip.style.display = 'none';
      }
      var drag = null, cv = ren.domElement; cv.style.cursor = 'grab';
      cv.addEventListener('pointerdown', function (e) {
        drag = { x: e.clientX, y: e.clientY, th: VIEW.th, ph: VIEW.ph, mv: 0, mouse: e.pointerType === 'mouse' };
        if (drag.mouse) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
      });
      cv.addEventListener('pointermove', function (e) {
        if (drag && drag.mouse) {
          var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.mv = Math.max(drag.mv, Math.abs(dx) + Math.abs(dy));
          if (drag.mv > 3) { VIEW.th = drag.th - dx * 0.007; VIEW.ph = Math.max(0.12, Math.min(1.22, drag.ph - dy * 0.005)); place(); req(); hov(null); return; }
        }
        if (e.pointerType === 'mouse' && !drag) hov(hit(e), e);
      });
      cv.addEventListener('pointerup', function (e) {
        var d = drag; drag = null; if (!d) return;
        if (d.mv <= 3 && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) <= 8) { var m = hit(e); if (m && o.pick) { tip.style.display = 'none'; o.pick(m.userData.kind, m.userData.code); } }
      });
      cv.addEventListener('pointercancel', function () { drag = null; });
      cv.addEventListener('pointerleave', function () { if (!drag) hov(null); });
      lay.addEventListener('click', function (e) { var d = e.target.closest('.lb'); if (d && o.pick) o.pick(d.dataset.k, d.dataset.c); });
      var anim = 0;
      function turn(th, ph) { // 부드럽게 돌림
        var a = { th: VIEW.th, ph: VIEW.ph, R: R }, t0 = performance.now(), my = ++anim;
        VIEW.th = th; VIEW.ph = ph; fit(); var Rt = R; VIEW.th = a.th; VIEW.ph = a.ph; R = a.R; // 돌린 뒤에도 화면에 꽉 차게
        (function step(now) { if (dead || my !== anim) return; var k = Math.min(1, (now - t0) / 420), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; VIEW.th = a.th + (th - a.th) * e; VIEW.ph = a.ph + (ph - a.ph) * e; R = a.R + (Rt - a.R) * e; place(); draw(); if (k < 1) requestAnimationFrame(step); })(t0);
      }
      ctl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var r = b.dataset.r;
        if (r === '0') turn(DEF.th, DEF.ph); else if (r === 'top') turn(VIEW.th, 0.14); else turn(VIEW.th + (+r) * Math.PI / 6, VIEW.ph < 0.3 ? DEF.ph : VIEW.ph);
      });
      var onRs = function () { var w = Math.max(280, box.clientWidth); if (Math.abs(w - Wd) < 4) return; Wd = w; ren.setSize(Wd, Hd); cam.aspect = Wd / Hd; cam.updateProjectionMatrix(); fit(); draw(); };
      window.addEventListener('resize', onRs);
      api.destroy = function () {
        dead = true; window.removeEventListener('resize', onRs); tip.style.display = 'none';
        M.forEach(function (m) { m.geometry.dispose(); m.material.forEach(function (x) { x.dispose(); }); m.children.forEach(function (c) { c.geometry.dispose(); c.material.dispose(); }); });
        ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); if (wrap.parentNode) wrap.parentNode.removeChild(wrap); svg.style.display = '';
      };
      return api;
    }, function (err) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); svg.style.display = ''; throw err; });
  }
  window.MAP3D = { svg: svg3d };
})();
