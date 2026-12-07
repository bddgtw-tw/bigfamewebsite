/* Store anatomy (ja): selecting a hotspot pushes the photo in on that part
   and draws a leader line to a label with its reference code.
   Works alongside flagship.js, which keeps updating the side panel. */
(function () {
  var stage = document.querySelector('.hotspot-stage');
  if (!stage) return;
  var img = stage.querySelector('img');
  var pins = Array.prototype.slice.call(stage.querySelectorAll('.hotspot-pin'));
  if (!img || !pins.length) return;

  // Reference codes only where the part is a catalogue item; the rest are made to order.
  var LABELS = {
    'wall-bay': { code: 'RT-2540', name: '25×40 mm 有孔支柱・片持ち棚' },
    'hooks': { code: 'DBTHK001', name: '有孔ボード用フック' },
    'island-table': { code: '特注', name: 'バーチ突板 × 強化ガラス天板' },
    'counter': { code: '特注', name: '分割式レジカウンター' }
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  pins.forEach(function (p) {
    p.dataset.x = parseFloat(p.style.left) / 100;
    p.dataset.y = parseFloat(p.style.top) / 100;
  });

  var svgNS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'hz-lines');
  svg.setAttribute('aria-hidden', 'true');
  var line = document.createElementNS(svgNS, 'polyline');
  svg.appendChild(line);
  stage.appendChild(svg);

  var label = document.createElement('div');
  label.className = 'hz-label';
  label.setAttribute('aria-hidden', 'true');
  stage.appendChild(label);

  var reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'hz-reset';
  reset.textContent = '全体を見る';
  stage.appendChild(reset);

  var current = null;

  function place(id) {
    var W = stage.clientWidth, H = stage.clientHeight;
    var S = id ? (W < 600 ? 1.7 : 1.9) : 1;
    var dx = 0, dy = 0, target = null;
    if (id) {
      target = pins.filter(function (p) { return p.getAttribute('data-hotspot-id') === id; })[0];
      if (!target) return;
      var px = target.dataset.x * W, py = target.dataset.y * H;
      var wantX = px < W / 2 ? W * 0.36 : W * 0.64;
      dx = Math.min(0, Math.max(W - S * W, wantX - S * px));
      dy = Math.min(0, Math.max(H - S * H, H * 0.5 - S * py));
    }
    img.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + S + ')';
    pins.forEach(function (p) {
      var x = dx + S * p.dataset.x * W, y = dy + S * p.dataset.y * H;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      var off = x < 8 || y < 8 || x > W - 8 || y > H - 8;
      p.classList.toggle('hz-off', !!id && (off || p !== target));
    });
    stage.classList.toggle('is-zoomed', !!id);
    if (!id) { label.classList.remove('is-on'); line.setAttribute('points', ''); return; }

    var info = LABELS[id] || { code: '', name: '' };
    label.innerHTML = '<span class="hz-code"></span><span class="hz-name"></span>';
    label.firstChild.textContent = info.code;
    label.lastChild.textContent = info.name;
    var tx = dx + S * target.dataset.x * W, ty = dy + S * target.dataset.y * H;
    var right = tx < W / 2;
    var lw = W < 600 ? Math.min(230, W * 0.6) : Math.min(260, W * 0.42);
    label.style.width = lw + 'px';
    var lx = right ? Math.min(W - lw - 16, tx + W * 0.16) : Math.max(16, tx - W * 0.16 - lw);
    var ly = ty < H * 0.5 ? Math.min(H - 80, ty + H * 0.14) : Math.max(16, ty - H * 0.14 - 56);
    label.style.left = lx + 'px';
    label.style.top = ly + 'px';
    var ex = right ? lx : lx + lw, ey = ly + 18;
    var mx = right ? ex - 24 : ex + 24;
    line.setAttribute('points', tx + ',' + ty + ' ' + mx + ',' + ey + ' ' + ex + ',' + ey);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var len = Math.hypot(mx - tx, ey - ty) + Math.abs(ex - mx);
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = reduce ? 0 : len;
    label.classList.remove('is-on');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        line.style.strokeDashoffset = 0;
        label.classList.add('is-on');
      });
    });
  }

  function go(id) { current = id; place(id); }

  document.querySelectorAll('[data-hotspot-id]').forEach(function (el) {
    el.addEventListener('click', function () { go(el.getAttribute('data-hotspot-id')); });
  });
  reset.addEventListener('click', function () { go(null); });
  stage.addEventListener('keydown', function (e) { if (e.key === 'Escape' && current) go(null); });
  window.addEventListener('resize', function () { place(current); });
  if (img.complete) place(null); else img.addEventListener('load', function () { place(null); });
})();
