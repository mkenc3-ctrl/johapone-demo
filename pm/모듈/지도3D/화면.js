/* PM업무관리 — 지도 입체(3D) 보기 (window.MAP3DL)
   Leaflet 지도에 「평면 2D / 입체 3D」 단추를 붙임. 입체를 누르면 같은 자리를 MapLibre로 기울여 보여 줌.
   - 바탕: 2D와 같은 바탕(일반 지도 = OpenStreetMap, 위성 = Esri) + 주변 건물 입체(OpenFreeMap, 오픈스트리트맵 건물 자료 — 빠진 건물이 있을 수 있음)
   - 2D 지도에 그려진 선·면·점·표시를 그대로 옮김. 면의 options.h3d(미터)가 있으면 그 높이로 세움(가설계 동)
   - opts.cut() → [[위도,경도]…] 목록: 그 안의 지금 건물은 숨김(새 계획과 겹치지 않게)
   - 입체가 기본(2026-12-06 사장님). 「평면 2D」를 고르면 지도 종류(opts.key)마다 이 기기에 기억
   MapLibre는 처음 「입체」를 누를 때만 불러옴 */
(function () {
  var MV = '4.7.1', MLP = null, CDN = 'https://cdn.jsdelivr.net/npm/maplibre-gl@' + MV + '/dist/';
  function ml() {
    if (window.maplibregl) return Promise.resolve();
    if (MLP) return MLP;
    MLP = new Promise(function (ok, no) {
      var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = CDN + 'maplibre-gl.css'; document.head.appendChild(k);
      var s = document.createElement('script'); s.src = CDN + 'maplibre-gl.js'; s.onload = ok; s.onerror = function () { MLP = null; no(new Error('load')); }; document.head.appendChild(s);
    });
    return MLP;
  }
  var LAST = {}; // 같은 지도를 곧바로 다시 그릴 때(화면 새로 그림) 기울기·방향 그대로, 움직임 없이
  function okGL() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function pref(k, v) { try { if (v === undefined) return localStorage.getItem('pm_map3d_' + k) !== '0'; localStorage.setItem('pm_map3d_' + k, v ? '1' : '0'); } catch (e) { return v === undefined; } }
  var KO = { // MapLibre 단추 안내 글을 한글로
    'NavigationControl.ResetBearing': '북쪽이 위로', 'NavigationControl.ZoomIn': '크게', 'NavigationControl.ZoomOut': '작게',
    'AttributionControl.ToggleAttribution': '지도 출처', 'AttributionControl.MapFeedback': '지도 의견',
    'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl 키를 누른 채 바퀴를 굴리면 크게·작게 됩니다',
    'CooperativeGesturesHandler.MacHelpText': '⌘ 키를 누른 채 바퀴를 굴리면 크게·작게 됩니다',
    'CooperativeGesturesHandler.MobileHelpText': '두 손가락으로 움직이세요'
  };
  var CSS = '.m3sw{display:flex;box-shadow:0 1px 4px rgba(0,0,0,.25)}.m3sw button{font:inherit;font-size:13.5px;font-weight:700;min-height:32px;padding:0 10px;border:1px solid #b9c0c6;background:#fff;color:#2b3640;cursor:pointer}.m3sw button+button{border-left:0}.m3sw button.on{background:#24506b;border-color:#24506b;color:#fff}' +
    '.m3gl{width:100%;height:100%}.m3on .leaflet-control-container .leaflet-control:not(.m3sw){display:none}.m3ov{position:absolute;inset:0;z-index:800;background:#e9ece8}.m3ov .maplibregl-ctrl-attrib{font-size:11px}' +
    '.m3ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;color:#24506b;background:rgba(233,236,232,.85);z-index:5}' +
    '.m3hint{position:absolute;left:8px;bottom:6px;z-index:4;background:rgba(255,255,255,.9);padding:4px 8px;font-size:12.5px;color:#3a4650;pointer-events:none;max-width:70%}' +
    '.m3lb{font-size:12px;font-weight:700;color:#1d3d52;background:rgba(255,255,255,.86);padding:1px 5px;white-space:nowrap;pointer-events:none}' +
    '.m3cut{position:absolute;right:10px;top:50px;z-index:4;font:inherit;font-size:12.5px;padding:4px 8px;border:1px solid #b9c0c6;background:rgba(255,255,255,.94);cursor:pointer}';
  function css() { if (document.getElementById('m3css')) return; var s = document.createElement('style'); s.id = 'm3css'; s.textContent = CSS; document.head.appendChild(s); }

  // Leaflet 위에 그려진 것 → GeoJSON
  function circlePoly(c, r) { var P = [], n = 48, la = c.lat * Math.PI / 180; for (var i = 0; i <= n; i++) { var a = i / n * 2 * Math.PI; P.push([c.lng + r * Math.sin(a) / (111320 * Math.cos(la)), c.lat + r * Math.cos(a) / 110540]); } return P; }
  function collect(m) {
    var F = [], MK = [];
    m.eachLayer(function (l) {
      if (l instanceof L.TileLayer || l instanceof L.LayerGroup || !l.options) return;
      var o = l.options, tt = l.getTooltip && l.getTooltip(), tip = tt ? String(tt.getContent() || '').replace(/<[^>]*>/g, '') : '';
      var pr = { color: o.color || '#3388ff', fill: o.fillColor || o.color || '#3388ff', fo: o.fill === false ? 0 : (o.fillOpacity == null ? 0.2 : o.fillOpacity), w: o.stroke === false ? 0 : (o.weight == null ? 3 : o.weight), dash: o.dashArray ? 1 : 0, lo: o.opacity == null ? 1 : o.opacity };
      if (l instanceof L.Circle) { F.push({ type: 'Feature', properties: pr, geometry: { type: 'Polygon', coordinates: [circlePoly(l.getLatLng(), l.getRadius())] } }); return; }
      if (l instanceof L.CircleMarker) { pr.r = o.radius || 6; F.push({ type: 'Feature', properties: pr, geometry: { type: 'Point', coordinates: [l.getLatLng().lng, l.getLatLng().lat] } }); return; }
      if (l instanceof L.Polyline) {
        var g; try { g = l.toGeoJSON(); } catch (e) { return; }
        if (!g || !g.geometry) return;
        if (l instanceof L.Polygon && o.h3d > 0) { pr.h = +o.h3d; if (o.fill3d) pr.fill = o.fill3d; }
        g.properties = pr; F.push(g);
        if (tip && tt.options.permanent) { var c = l.getBounds().getCenter(); MK.push({ ll: [c.lng, c.lat], html: '<div class="m3lb">' + tip.replace(/[<>&]/g, '') + '</div>' }); }
        return;
      }
      if (l instanceof L.Marker) {
        var ic = o.icon && o.icon.options || {}, ll = l.getLatLng();
        MK.push({ ll: [ll.lng, ll.lat], html: ic.html != null ? '<div class="' + (ic.className || '') + '" style="transform:translate(0,0)">' + (typeof ic.html === 'string' ? ic.html : ic.html.outerHTML) + '</div>' : null, z: o.zIndexOffset || 0, click: l });
      }
    });
    return { type: 'FeatureCollection', features: F, mk: MK };
  }
  function inPoly(x, y, R) { var c = false; for (var i = 0, j = R.length - 1; i < R.length; j = i++) { var a = R[i], b = R[j]; if ((a[0] > y) !== (b[0] > y) && x < (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; } // R: [[위도,경도]…], x=경도 y=위도

  function attach(m, opts) {
    opts = opts || {}; css();
    var C = m.getContainer(), key = opts.key || 'map', st = { on: false, gl: null, ov: null, mk: [], t: 0 };
    var sw = L.control({ position: opts.pos || 'topright' });
    sw.onAdd = function () {
      var d = L.DomUtil.create('div', 'm3sw leaflet-control');
      d.innerHTML = '<button type="button" data-v="0" class="on">평면 2D</button><button type="button" data-v="1">입체 3D</button>';
      L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d);
      d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; api.set(b.dataset.v === '1', true); });
      return d;
    };
    sw.addTo(m);
    function mark() { var d = sw.getContainer(); if (d) [].forEach.call(d.querySelectorAll('button'), function (b) { b.classList.toggle('on', (b.dataset.v === '1') === st.on); }); C.classList.toggle('m3on', st.on); }
    function baseOf() {
      var sat = false, lbl = false;
      m.eachLayer(function (l) { if (l instanceof L.TileLayer && l._url) { if (/World_Imagery/.test(l._url)) sat = true; if (/Reference\/World_Transportation/.test(l._url)) lbl = true; } });
      return { sat: sat, lbl: lbl };
    }
    function style(b) {
      var S = {
        version: 8,
        sources: {
          base: b.sat ? { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: '위성 사진 © Esri, Maxar, Earthstar Geographics' }
            : { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap' },
          ofm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '건물 입체 © OpenFreeMap · OpenStreetMap' },
          ov: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
        },
        layers: [{ id: 'base', type: 'raster', source: 'base', paint: b.sat ? {} : { 'raster-saturation': -0.35 } }]
      };
      if (b.lbl) { S.sources.lbl = { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19 }; S.layers.push({ id: 'lbl', type: 'raster', source: 'lbl', paint: { 'raster-opacity': 0.7 } }); }
      S.layers.push(
        { id: 'ov-fill', type: 'fill', source: 'ov', filter: ['all', ['==', ['geometry-type'], 'Polygon'], ['!', ['has', 'h']]], paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': ['get', 'fo'] } },
        { id: 'bld', type: 'fill-extrusion', source: 'ofm', 'source-layer': 'building', minzoom: 13, paint: { 'fill-extrusion-color': b.sat ? '#d8d2c6' : '#ddd6ca', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': b.sat ? 0.8 : 0.9, 'fill-extrusion-vertical-gradient': true } },
        { id: 'ov-line', type: 'line', source: 'ov', filter: ['all', ['!=', ['geometry-type'], 'Point'], ['==', ['get', 'dash'], 0], ['>', ['get', 'w'], 0]], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'w'], 'line-opacity': ['get', 'lo'] } },
        { id: 'ov-dash', type: 'line', source: 'ov', filter: ['all', ['!=', ['geometry-type'], 'Point'], ['==', ['get', 'dash'], 1]], paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'w'], 'line-dasharray': [2, 2] } },
        { id: 'ov-ext', type: 'fill-extrusion', source: 'ov', filter: ['has', 'h'], paint: { 'fill-extrusion-color': ['get', 'fill'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.96, 'fill-extrusion-vertical-gradient': true } },
        { id: 'ov-pt', type: 'circle', source: 'ov', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': ['get', 'r'], 'circle-color': ['get', 'fill'], 'circle-opacity': ['get', 'fo'], 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': ['get', 'w'], 'circle-pitch-alignment': 'map' } }
      );
      return S;
    }
    function sync() { // 2D에 그려진 것을 3D로 옮김
      if (!st.gl || !st.gl.getSource('ov')) return;
      var g = collect(m); st.gl.getSource('ov').setData({ type: 'FeatureCollection', features: g.features });
      st.mk.forEach(function (x) { x.remove(); }); st.mk = [];
      g.mk.forEach(function (k) {
        var mk;
        if (k.html) { var el = document.createElement('div'); el.innerHTML = k.html; el = el.firstChild; if (k.click) { el.style.cursor = 'pointer'; el.addEventListener('click', function (e) { e.stopPropagation(); k.click.fire('click'); }); } mk = new maplibregl.Marker({ element: el, anchor: 'center' }); }
        else mk = new maplibregl.Marker({ color: '#c0392b' });
        mk.setLngLat(k.ll).addTo(st.gl); if (k.z > 0 && mk.getElement()) mk.getElement().style.zIndex = 2; st.mk.push(mk);
      });
      cut();
    }
    function cut() { // 계획 구역 안의 지금 건물 숨기기
      var gl = st.gl; if (!gl || !opts.cut || !gl.getLayer('bld')) return;
      var R = (opts.cut() || []).filter(function (r) { return r && r.length > 2; });
      if (!R.length || st.keep) { gl.setFilter('bld', null); return; }
      var ids = {}, fs; try { fs = gl.querySourceFeatures('ofm', { sourceLayer: 'building' }); } catch (e) { return; }
      fs.forEach(function (f) {
        if (f.id == null) return; var g = f.geometry, ring = g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates[0][0] : null; if (!ring) return;
        var x = 0, y = 0; ring.forEach(function (p) { x += p[0]; y += p[1]; }); x /= ring.length; y /= ring.length;
        if (R.some(function (r) { return inPoly(x, y, r); })) ids[f.id] = 1;
      });
      var L0 = Object.keys(ids).map(Number);
      gl.setFilter('bld', L0.length ? ['!', ['in', ['id'], ['literal', L0]]] : null);
    }
    function on() {
      if (st.gl || st.busy) return; if (!okGL()) { if (st.user) alert('이 기기에서는 입체 지도를 그릴 수 없습니다.'); api.set(false); return; }
      st.busy = 1;
      var ov = document.createElement('div'); ov.className = 'm3ov'; ov.innerHTML = '<div class="m3gl"></div><div class="m3ld">입체 지도를 불러오는 중…</div>'; C.appendChild(ov); st.ov = ov; // MapLibre가 자기 상자를 relative로 바꾸므로 안쪽 상자에 그림
      L.DomEvent.disableClickPropagation(ov); L.DomEvent.disableScrollPropagation(ov);
      ['pointerdown', 'mousedown', 'touchstart', 'dblclick', 'keydown'].forEach(function (t) { ov.addEventListener(t, function (e) { e.stopPropagation(); }); });
      ml().then(function () {
        st.busy = 0; if (!st.on || st.ov !== ov) return;
        var c = m.getCenter(), z = m.getZoom() - 1, coop = !(m.scrollWheelZoom && m.scrollWheelZoom.enabled());
        var lv = LAST[key] && Date.now() - LAST[key].t < 180000 ? LAST[key] : null;
        var gl = new maplibregl.Map({ container: ov.querySelector('.m3gl'), style: style(baseOf()), center: [c.lng, c.lat], zoom: lv ? z + 0.35 : z, pitch: lv ? lv.p : 0, bearing: lv ? lv.b : 0, maxPitch: 75, attributionControl: false, cooperativeGestures: coop, locale: KO, dragRotate: true, pitchWithRotate: true });
        st.gl = gl;
        gl.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left'); gl.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
        gl.on('load', function () {
          var ld = ov.querySelector('.m3ld'); if (ld) ld.remove();
          sync();
          var h = document.createElement('div'); h.className = 'm3hint';
          h.textContent = (matchMedia('(pointer:coarse)').matches ? '두 손가락으로 돌리기·기울이기' : '오른쪽 버튼으로 끌면 돌리기·기울이기') + ' · 주변 건물은 공개 지도 자료(빠진 건물 있음)';
          ov.appendChild(h);
          [].forEach.call(ov.querySelectorAll('.maplibregl-compact-show'), function (e) { e.classList.remove('maplibregl-compact-show'); }); // 출처는 ⓘ 눌러 보기
          if (opts.cut) { var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'm3cut'; cb.textContent = '구역 안 지금 건물 보이기'; cb.onclick = function () { st.keep = !st.keep; cb.textContent = st.keep ? '구역 안 지금 건물 숨기기' : '구역 안 지금 건물 보이기'; cut(); }; ov.appendChild(cb); }
          if (!lv) gl.easeTo({ pitch: opts.pitch || 58, bearing: opts.bearing == null ? -18 : opts.bearing, zoom: z + 0.35, duration: 1100 });
        });
        gl.on('idle', function () { if (st.gl === gl) { clearTimeout(st.ct); st.ct = setTimeout(cut, 60); } });
        gl.on('error', function () {}); // 바탕 조각 하나가 안 와도 멈추지 않게
        if (window.ResizeObserver) { st.ro = new ResizeObserver(function () { if (st.gl) st.gl.resize(); }); st.ro.observe(C); }
      }, function () { st.busy = 0; if (st.user) alert('입체 지도를 불러오지 못했습니다 (인터넷 확인).'); api.set(false); });
    }
    function off() {
      if (st.gl) { try { LAST[key] = { p: st.gl.getPitch(), b: st.gl.getBearing(), t: Date.now() }; } catch (e) {} try { var c = st.gl.getCenter(); m.setView([c.lat, c.lng], Math.round((st.gl.getZoom() + 1) * 4) / 4, { animate: false }); } catch (e) {} st.mk.forEach(function (x) { x.remove(); }); st.mk = []; try { st.gl.remove(); } catch (e) {} st.gl = null; }
      if (st.ro) { st.ro.disconnect(); st.ro = null; }
      if (st.ov && st.ov.parentNode) st.ov.parentNode.removeChild(st.ov); st.ov = null;
      setTimeout(function () { try { m.invalidateSize(); } catch (e) {} }, 0);
    }
    var api = {
      set: function (v, user) { v = !!v; st.user = !!user; if (user) pref(key, v); if (v === st.on) return; st.on = v; mark(); if (v) on(); else off(); },
      refresh: function () { if (st.gl) { clearTimeout(st.t); st.t = setTimeout(sync, 80); } },
      get on() { return st.on; }
    };
    m.on('layeradd layerremove', function (e) { if (!(e.layer instanceof L.TileLayer)) api.refresh(); });
    m.on('unload', function () { off(); });
    if (pref(key) && (!opts.allow || opts.allow())) api.set(true);
    return api;
  }
  window.MAP3DL = { attach: attach };
})();
