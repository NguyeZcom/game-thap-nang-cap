/* Bản đồ thế giới động: hiệu ứng phủ trên ảnh Ngài duyệt, mây phủ map chưa mở, điểm chạm từng tháp. */
(function () {
  "use strict";

  var stage = document.getElementById("worldMapStage");
  var canvas = document.getElementById("worldMapFx");
  var ctx = canvas.getContext("2d");
  var pauseBtn = null;

  var fx = { grass: true, sand: true, snow: true, volcano: true, demon: true, sea: true, boats: true };
  var running = false; var cloudState = {desert:1,snow:1,volcano:1,demon:1}; var revealStart = 0;
  var t = 0; // animation clock, seconds; freezes while paused
  /* 0.2.60 TỐI ƯU FPS BẢN ĐỒ: W/H là kích thước ẢNH bản
     đồ đang hiển thị (cover full màn, kéo pan), canvas
     chỉ bằng khung nhìn và vẽ lệch theo view. Hạt ngoài
     khung nhìn bị cắt bỏ, mật độ hạt phụ giảm trên màn
     nhỏ, mây vẽ sẵn một lần rồi dán lại, vòng vẽ chỉ
     chạy khi bản đồ đang mở. */
  var W = 0, H = 0, U = 1; // map css px size, U = W/1000
  var view = {x:0,y:0,mapW:0,mapH:0,vw:0,vh:0};
  var vis = {x0:0,y0:0,x1:1,y1:1}; // vùng ảnh đang thấy, 0..1
  var dpr = 1, stride = 1, viewDirty = true;
  var isOpen = false, rafId = 0, lastDraw = 0;
  var reducedMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function updateVis(){
    if(!view.mapW||!view.mapH){vis={x0:0,y0:0,x1:1,y1:1};return;}
    var mx=90/view.mapW,my=90/view.mapH;
    vis={x0:-view.x/view.mapW-mx,y0:-view.y/view.mapH-my,
      x1:(-view.x+view.vw)/view.mapW+mx,
      y1:(-view.y+view.vh)/view.mapH+my};
  }
  function inVis(nx,ny){return nx>=vis.x0&&nx<=vis.x1&&ny>=vis.y0&&ny<=vis.y1;}
  function regionVis(x0,y0,x1,y1){
    return x1>=vis.x0&&x0<=vis.x1&&y1>=vis.y0&&y0<=vis.y1;
  }

  /* ---------- deterministic random so the layout is stable ---------- */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var z = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry32(20261224);
  function rr(a, b) { return a + rnd() * (b - a); }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }

  /* ---------- regions (normalised 0..1 over the image) ---------- */
  var GRASS_POLY = [
    [0.008, 0.66], [0.03, 0.52], [0.09, 0.43], [0.16, 0.465], [0.24, 0.50],
    [0.315, 0.575], [0.335, 0.645], [0.29, 0.72], [0.245, 0.80], [0.21, 0.885],
    [0.145, 0.92], [0.07, 0.905], [0.02, 0.845], [0.005, 0.75]
  ];
  var DESERT_POLY = [
    [0.30, 0.80], [0.345, 0.70], [0.43, 0.675], [0.53, 0.70], [0.615, 0.755],
    [0.67, 0.845], [0.645, 0.93], [0.55, 0.985], [0.42, 0.99], [0.335, 0.945], [0.295, 0.875]
  ];
  var SNOW_POLY = [
    [0.39, 0.565], [0.43, 0.45], [0.50, 0.385], [0.575, 0.355], [0.66, 0.40],
    [0.74, 0.445], [0.805, 0.53], [0.815, 0.64], [0.765, 0.735], [0.68, 0.76],
    [0.565, 0.70], [0.465, 0.655], [0.40, 0.625]
  ];
  // land ellipses the sea sparkles must avoid: cx, cy, rx, ry
  var LAND = [
    [0.16, 0.66, 0.175, 0.27],
    [0.485, 0.83, 0.195, 0.17],
    [0.60, 0.555, 0.22, 0.215],
    [0.46, 0.215, 0.17, 0.18],
    [0.815, 0.205, 0.145, 0.185]
  ];
  function inLand(x, y, pad) {
    for (var i = 0; i < LAND.length; i++) {
      var e = LAND[i];
      var dx = (x - e[0]) / (e[2] * pad), dy = (y - e[1]) / (e[3] * pad);
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  }

  /* ---------- particle sets ---------- */
  var leaves = [], pollen = [], i;
  var LEAF_COLORS = ["#7ec850", "#a8d94e", "#e8d44d", "#5dbb63", "#cfe06a"];
  for (i = 0; i < 26; i++) leaves.push({
    x0: rr(0, 0.32), y0: rr(0.47, 0.88), speed: rr(0.010, 0.020),
    phase: rr(0, 6.28), spin: rr(0.6, 1.6), size: rr(3.2, 5.2), color: pick(LEAF_COLORS)
  });
  for (i = 0; i < 20; i++) pollen.push({
    x0: rr(0, 0.32), y0: rr(0.46, 0.89), speed: rr(0.006, 0.012),
    phase: rr(0, 6.28), size: rr(1.1, 1.9)
  });
  var windStreaks = [
    { y: 0.525, dur: 8.5, phase: 0.05 }, { y: 0.605, dur: 10.5, phase: 0.42 },
    { y: 0.685, dur: 7.5, phase: 0.68 }, { y: 0.765, dur: 11.5, phase: 0.22 },
    { y: 0.845, dur: 9.5, phase: 0.85 }
  ];

  // Gentle desert wind only: few, slow, faint. The clear motion is
  // three slow swirling dust spirals, not a sandstorm.
  var sandStreaks = [];
  for (i = 0; i < 7; i++) sandStreaks.push({
    y: rr(0.71, 0.95), dur: rr(15, 23), phase: rnd(),
    len: rr(0.045, 0.085), alpha: rr(0.10, 0.18), width: rr(1.4, 2.4)
  });
  var sandGrains = [];
  for (i = 0; i < 22; i++) sandGrains.push({
    x0: rr(0, 0.36), y0: rr(0.71, 0.955), speed: rr(0.007, 0.014),
    phase: rr(0, 6.28), size: rr(1.0, 1.8), light: rnd() < 0.4
  });
  var dustPuffs = [];
  for (i = 0; i < 4; i++) dustPuffs.push({
    x0: rr(0, 0.32), y0: rr(0.74, 0.93), speed: rr(0.0035, 0.0065),
    phase: rr(0, 6.28), size: rr(13, 24)
  });
  var SAND_SWIRLS = [
    { x: 0.345, y: 0.868, r: 25, phase: 0.0 },
    { x: 0.545, y: 0.862, r: 22, phase: 2.2 },
    { x: 0.625, y: 0.798, r: 24, phase: 4.1 }
  ];

  var flakes = [];
  for (i = 0; i < 80; i++) flakes.push({
    x0: rr(0.39, 0.81), y0: rr(0, 0.42), fall: rr(0.008, 0.016),
    sway: rr(0.5, 1.0), phase: rr(0, 6.28), size: rr(1.0, 2.4), alpha: rr(0.35, 0.8)
  });

  var EMITTERS = [
    { x: 0.452, y: 0.062, scale: 1.0, count: 14, rise: 0.085, life: 8, alpha: 0.20 },
    { x: 0.378, y: 0.158, scale: 0.55, count: 8, rise: 0.05, life: 6.5, alpha: 0.12 },
    { x: 0.458, y: 0.205, scale: 0.55, count: 8, rise: 0.05, life: 6.5, alpha: 0.12 },
    { x: 0.527, y: 0.145, scale: 0.55, count: 8, rise: 0.05, life: 6.5, alpha: 0.12 }
  ];
  EMITTERS.forEach(function (e) {
    e.puffs = [];
    for (var j = 0; j < e.count; j++) e.puffs.push({ off: j / e.count + rr(-0.02, 0.02), phase: rr(0, 6.28) });
  });
  var embers = [];
  for (i = 0; i < 36; i++) {
    var em = EMITTERS[i % EMITTERS.length];
    embers.push({ e: em, off: rnd(), life: rr(2.5, 4.5), phase: rr(0, 6.28), rise: rr(0.035, 0.06) });
  }

  var mistPuffs = [];
  for (i = 0; i < 8; i++) mistPuffs.push({ angle: (i / 8) * 6.283 + rr(-0.2, 0.2), r: rr(26, 42), phase: rr(0, 6.28) });
  var demonMotes = [];
  for (i = 0; i < 24; i++) demonMotes.push({
    side: i % 2 === 0 ? -1 : 1, off: rnd(), dist: rr(0.05, 0.11),
    life: rr(5, 8), phase: rr(0, 6.28), size: rr(1.3, 2.2)
  });

  var sparkles = [];
  while (sparkles.length < 230) {
    var sx = rr(0.004, 0.996), sy = rr(0.01, 0.99);
    if (inLand(sx, sy, 1.02)) continue;
    sparkles.push({ x: sx, y: sy, len: rr(14, 34), period: rr(1.8, 3.6), phase: rr(0, 6.28), alpha: rr(0.38, 0.68), drift: rr(0.006, 0.014) });
  }
  var waveCrests = [];
  while (waveCrests.length < 90) {
    var wx = rr(0.004, 0.996), wy = rr(0.015, 0.985);
    if (inLand(wx, wy, 1.04)) continue;
    waveCrests.push({ x: wx, y: wy, len: rr(20, 42), speed: rr(0.008, 0.018), phase: rr(0, 6.28), alpha: rr(0.35, 0.60) });
  }
  var caustics = [];
  while (caustics.length < 26) {
    var cx2 = rr(0.01, 0.99), cy2 = rr(0.02, 0.98);
    if (inLand(cx2, cy2, 1.05)) continue;
    caustics.push({ x: cx2, y: cy2, r: rr(46, 96), speed: rr(0.004, 0.009), phase: rr(0, 6.28) });
  }
  var foam = [];
  LAND.forEach(function (e) {
    for (var j = 0; j < 30; j++) foam.push({
      e: e, angle: rr(0, 6.283), factor: rr(1.015, 1.06),
      size: rr(1.5, 3.0), phase: rr(0, 6.28)
    });
  });

  // Every sea-life lane stays wholly in open water. Fish schools use
  // small ellipses in the bottom-left, right-hand and bottom-right sea;
  // their full sprite boxes never reach any island shore.
  var SHIPS = [
    { ax: 0.070, ay: 0.158, bx: 0.202, by: 0.084, period: 64, phase: 0.25, kind: "ship", width: 0.092 },
    { ax: 0.945, ay: 0.578, bx: 0.906, by: 0.822, period: 72, phase: 0.45, kind: "fishing", width: 0.070 }
  ];
  var FISH_SCHOOLS = [
    { cx: 0.055, cy: 0.950, rx: 0.014, ry: 0.007, period: 44, phase: 0.0, width: 0.060 },
    { cx: 0.928, cy: 0.468, rx: 0.018, ry: 0.030, period: 50, phase: 2.1, width: 0.064 },
    { cx: 0.848, cy: 0.940, rx: 0.026, ry: 0.014, period: 48, phase: 4.0, width: 0.064 }
  ];

  /* ---------- helpers ---------- */
  function clipPoly(poly) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0] * W, poly[0][1] * H);
    for (var j = 1; j < poly.length; j++) ctx.lineTo(poly[j][0] * W, poly[j][1] * H);
    ctx.closePath();
    ctx.clip();
  }
  /* Vệt sáng mềm: sprite gradient vẽ sẵn theo màu, dán
     lại mỗi khung thay cho createRadialGradient mới.
     Hàng chục vệt mỗi khung trước đây là phần nặng
     nhất của cảnh biển/khói/sương. */
  var softSprites = {};
  function softDot(x, y, r, rgbaInner) {
    if (r <= 0) return;
    if (x + r < -view.x || x - r > -view.x + view.vw ||
        y + r < -view.y || y - r > -view.y + view.vh) return;
    var m = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(rgbaInner);
    if (!m) return;
    var alpha = parseFloat(m[4]);
    if (alpha <= 0.003) return;
    var key = m[1] + "," + m[2] + "," + m[3];
    var sp = softSprites[key];
    if (!sp) {
      sp = document.createElement("canvas");
      sp.width = sp.height = 128;
      var sc = sp.getContext("2d");
      var g = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(" + key + ",1)");
      g.addColorStop(1, "rgba(" + key + ",0)");
      sc.fillStyle = g;
      sc.fillRect(0, 0, 128, 128);
      softSprites[key] = sp;
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }

  /* ---------- 1. grass wind ---------- */
  function drawGrass() {
    if (!regionVis(0, 0.42, 0.37, 0.94)) return;
    ctx.save();
    clipPoly(GRASS_POLY);
    ctx.lineCap = "round";
    windStreaks.forEach(function (s) {
      var p = ((t / s.dur) + s.phase) % 1;
      var x = (0.005 + p * 0.27) * W;
      var y = (s.y + Math.sin(t * 0.6 + s.phase * 9) * 0.006) * H;
      var len = 0.075 * W;
      var a = Math.sin(Math.PI * p) * 0.34;
      ctx.strokeStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
      ctx.lineWidth = 2.2 * U;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y - 7 * U, x + len, y + 2 * U);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255," + (a * 0.5).toFixed(3) + ")";
      ctx.lineWidth = 1.4 * U;
      ctx.beginPath();
      ctx.moveTo(x + len * 0.15, y + 6 * U);
      ctx.quadraticCurveTo(x + len * 0.6, y + 1 * U, x + len * 1.05, y + 7 * U);
      ctx.stroke();
    });
    leaves.forEach(function (l, i) { if (i % stride) return;
      var x = (0.008 + ((l.x0 + t * l.speed) % 0.325)) * W;
      var y = (l.y0 + Math.sin(t * 0.9 + l.phase) * 0.009) * H;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * l.spin + l.phase);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size * U, l.size * 0.45 * U, 0, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    pollen.forEach(function (p, i) { if (i % stride) return;
      var x = (0.008 + ((p.x0 + t * p.speed) % 0.325)) * W;
      var y = (p.y0 + Math.sin(t * 0.7 + p.phase) * 0.007) * H;
      var a = 0.30 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.1 + p.phase));
      ctx.fillStyle = "rgba(255,244,180," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, p.size * U, 0, 6.2832);
      ctx.fill();
    });
    ctx.restore();
  }

  /* ---------- 2. desert wind: slow, sparse, gentle swirls ---------- */
  function drawSand() {
    if (!regionVis(0.27, 0.65, 0.69, 1)) return;
    ctx.save();
    clipPoly(DESERT_POLY);
    ctx.lineCap = "round";
    // very soft low dust, drifting slowly
    dustPuffs.forEach(function (d) {
      var x = (0.29 + ((d.x0 + t * d.speed) % 0.36)) * W;
      var y = (d.y0 + Math.sin(t * 0.35 + d.phase) * 0.004) * H;
      softDot(x, y, d.size * U, "rgba(240,190,120,0.10)");
    });
    // a few faint curved streaks, long period so they crawl
    sandStreaks.forEach(function (st) {
      var p = ((t / st.dur) + st.phase) % 1;
      var x = (0.285 + p * 0.32) * W;
      var y = (st.y + Math.sin(t * 0.4 + st.phase * 11) * 0.005) * H;
      var len = st.len * W;
      var a = Math.sin(Math.PI * p) * st.alpha;
      var g = ctx.createLinearGradient(x, y, x + len, y);
      g.addColorStop(0, "rgba(232,170,95,0)");
      g.addColorStop(0.4, "rgba(232,170,95," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,232,185,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = st.width * U;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + len * 0.3, y - 9 * U, x + len * 0.65, y + 7 * U, x + len, y - 2 * U);
      ctx.stroke();
    });
    // sparse individual grains
    sandGrains.forEach(function (gr, i) { if (i % stride) return;
      var x = (0.29 + ((gr.x0 + t * gr.speed) % 0.36)) * W;
      var y = (gr.y0 + Math.sin(t * 0.9 + gr.phase) * 0.005) * H;
      var a = 0.28 + 0.20 * Math.sin(t * 1.4 + gr.phase);
      ctx.fillStyle = gr.light
        ? "rgba(255,242,210," + a.toFixed(3) + ")"
        : "rgba(205,140,70," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(x, y, gr.size * 1.7 * U, gr.size * 0.5 * U, -0.08, 0, 6.2832);
      ctx.fill();
    });
    // three slow dust spirals: stacked turning ellipses rising gently,
    // so the swirling motion reads clearly without a sandstorm
    SAND_SWIRLS.forEach(function (sw) {
      var cx = (sw.x + Math.sin(t * 0.10 + sw.phase) * 0.006) * W;
      var cy = (sw.y + Math.cos(t * 0.08 + sw.phase) * 0.003) * H;
      for (var k = 0; k < 5; k++) {
        var ry = cy - k * 8.5 * U;
        var rx = (sw.r * (0.45 + k * 0.20)) * U;
        var start = t * 0.55 + sw.phase + k * 0.85;
        var ex = cx + Math.sin(t * 0.55 + sw.phase + k) * 2.2 * U;
        ctx.strokeStyle = "rgba(176,116,52," + (0.52 - k * 0.07).toFixed(3) + ")";
        ctx.lineWidth = (2.9 - k * 0.32) * U;
        ctx.beginPath();
        ctx.ellipse(ex, ry, rx, rx * 0.34, 0, start, start + 4.1);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,242,208," + (0.58 - k * 0.075).toFixed(3) + ")";
        ctx.lineWidth = (1.5 - k * 0.16) * U;
        ctx.beginPath();
        ctx.ellipse(ex, ry - 2.4 * U, rx * 0.92, rx * 0.30, 0, start + 0.35, start + 4.0);
        ctx.stroke();
      }
      // sand grains orbiting the funnel make the slow swirl unmistakable
      for (var j = 0; j < 12; j++) {
        var lvl = j % 4;
        var ang = t * 0.85 + sw.phase + j * 2.399;
        var orx = sw.r * (0.55 + lvl * 0.20) * U;
        var gx = cx + Math.cos(ang) * orx;
        var gy = cy - lvl * 8.5 * U + Math.sin(ang) * orx * 0.34;
        var ga = 0.52 + 0.34 * (0.5 + 0.5 * Math.sin(ang));
        ctx.fillStyle = j % 3 === 0
          ? "rgba(255,244,214," + ga.toFixed(3) + ")"
          : "rgba(190,128,58," + ga.toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(gx, gy, 3.3 * U, 1.6 * U, Math.sin(ang) * 0.5, 0, 6.2832);
        ctx.fill();
      }
      softDot(cx, cy - 12 * U, sw.r * 1.15 * U, "rgba(244,205,145,0.10)");
    });
    ctx.restore();
  }

  /* ---------- 3. light snow ---------- */
  function drawSnow() {
    if (!regionVis(0.37, 0.32, 0.84, 0.78)) return;
    ctx.save();
    clipPoly(SNOW_POLY);
    flakes.forEach(function (f, i) { if (i % stride) return;
      var prog = ((f.y0 + t * f.fall) % 0.42);
      var y = (0.34 + prog) * H;
      var x = (f.x0 + prog * 0.03 + Math.sin(t * f.sway + f.phase) * 0.006) * W;
      ctx.fillStyle = "rgba(255,255,255," + f.alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, f.size * U, 0, 6.2832);
      ctx.fill();
    });
    ctx.restore();
  }

  /* ---------- 4. volcano smoke + embers ---------- */
  function drawVolcano() {
    if (!regionVis(0.27, -0.05, 0.65, 0.40)) return;
    var glowA = 0.10 + 0.035 * Math.sin(t * 6.2832 / 3.5);
    softDot(0.452 * W, 0.062 * H, 42 * U, "rgba(255,120,40," + glowA.toFixed(3) + ")");
    EMITTERS.forEach(function (e) {
      e.puffs.forEach(function (pf) {
        var age = ((t / e.life) + pf.off) % 1;
        var x = (e.x + age * 0.018 + Math.sin(age * 5 + pf.phase) * 0.004) * W;
        var y = (e.y - age * e.rise) * H;
        var r = (8 + age * 30) * e.scale * U;
        var a = Math.sin(Math.PI * age) * e.alpha;
        softDot(x, y, r, "rgba(205,208,214," + a.toFixed(3) + ")");
      });
    });
    embers.forEach(function (em, i) { if (i % stride) return;
      var age = ((t / em.life) + em.off) % 1;
      var x = (em.e.x + Math.sin(age * 9 + em.phase) * 0.006 + age * 0.008) * W;
      var y = (em.e.y - age * em.rise) * H;
      var a = (1 - age) * (0.45 + 0.30 * Math.sin(t * 3 + em.phase));
      ctx.fillStyle = "rgba(255,160,60," + Math.max(0, a).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, 1.6 * U, 0, 6.2832);
      ctx.fill();
    });
  }

  /* ---------- 5. demon purple mist ---------- */
  function drawDemon() {
    if (!regionVis(0.66, -0.05, 0.97, 0.40)) return;
    var pulse = 0.85 + 0.15 * Math.sin(t * 6.2832 / 4);
    mistPuffs.forEach(function (m) {
      var a = m.angle + t * 0.03;
      var x = (0.815 + Math.cos(a) * 0.088) * W;
      var y = (0.288 + Math.sin(a) * 0.034) * H;
      var alpha = 0.16 * pulse * (0.8 + 0.2 * Math.sin(t * 0.8 + m.phase));
      softDot(x, y, m.r * U, "rgba(150,80,230," + alpha.toFixed(3) + ")");
    });
    demonMotes.forEach(function (m, i) { if (i % stride) return;
      var age = ((t / m.life) + m.off) % 1;
      var x = (0.815 + m.side * m.dist + Math.sin(age * 6 + m.phase) * 0.006) * W;
      var y = (0.30 - age * 0.14) * H;
      var a = Math.sin(Math.PI * age) * 0.55 * pulse;
      ctx.fillStyle = "rgba(192,132,252," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(x, y, m.size * U, 0, 6.2832);
      ctx.fill();
    });
  }

  /* ---------- 6. living sea, clearly moving ---------- */
  function drawSea() {
    ctx.lineCap = "round";
    // drifting light patches under the surface
    caustics.forEach(function (c, i) { if (i % stride) return;
      var x = (((c.x + t * c.speed) % 1.04) - 0.02) * W;
      var y = (c.y + Math.sin(t * 0.5 + c.phase) * 0.008) * H;
      if (!inVis(x / W, y / H) || inLand(x / W, y / H, 1.0)) return;
      var a = 0.10 + 0.07 * Math.sin(t * 0.9 + c.phase);
      softDot(x, y, c.r * U, "rgba(170,245,255," + Math.max(0.03, a).toFixed(3) + ")");
    });
    // wave crests travelling across the water
    waveCrests.forEach(function (wv, i) { if (i % stride) return;
      var nx = ((wv.x + t * wv.speed) % 1.03) - 0.015;
      if (!inVis(nx, wv.y) || inLand(nx, wv.y, 1.02)) return;
      var x = nx * W;
      var y = (wv.y + Math.sin(t * 1.4 + wv.phase) * 0.004) * H;
      var len = wv.len * U;
      var a = wv.alpha * (0.65 + 0.35 * Math.sin(t * 1.8 + wv.phase));
      ctx.strokeStyle = "rgba(235,253,255," + a.toFixed(3) + ")";
      ctx.lineWidth = 2.6 * U;
      ctx.beginPath();
      ctx.moveTo(x - len / 2, y);
      ctx.quadraticCurveTo(x - len * 0.18, y - 5.5 * U, x + len * 0.08, y);
      ctx.quadraticCurveTo(x + len * 0.30, y + 4 * U, x + len / 2, y - 1 * U);
      ctx.stroke();
      ctx.strokeStyle = "rgba(140,235,250," + (a * 0.55).toFixed(3) + ")";
      ctx.lineWidth = 1.7 * U;
      ctx.beginPath();
      ctx.moveTo(x - len * 0.34, y + 6 * U);
      ctx.quadraticCurveTo(x, y + 1.5 * U, x + len * 0.36, y + 6 * U);
      ctx.stroke();
    });
    // bright sparkle streaks drifting with the current
    sparkles.forEach(function (sp, i) { if (i % stride) return;
      var nx = ((sp.x + t * sp.drift) % 1.03) - 0.015;
      if (!inVis(nx, sp.y) || inLand(nx, sp.y, 1.01)) return;
      var k = 0.5 + 0.5 * Math.sin(t * 6.2832 / sp.period + sp.phase);
      var a = sp.alpha * (0.35 + 0.65 * k);
      var x = nx * W;
      var y = (sp.y + Math.sin(t * 1.1 + sp.phase) * 0.003) * H;
      var len = sp.len * U * (0.75 + 0.45 * k);
      ctx.strokeStyle = "rgba(225,252,255," + a.toFixed(3) + ")";
      ctx.lineWidth = 2.1 * U;
      ctx.beginPath();
      ctx.moveTo(x - len / 2, y);
      ctx.quadraticCurveTo(x, y - 2.5 * U, x + len / 2, y);
      ctx.stroke();
    });
    // foam breathing around every island shore
    foam.forEach(function (f, i) { if (i % stride) return;
      var breathe = f.factor + 0.018 * Math.sin(t * 1.5 + f.phase);
      var x = (f.e[0] + Math.cos(f.angle) * f.e[2] * breathe) * W;
      var y = (f.e[1] + Math.sin(f.angle) * f.e[3] * breathe) * H;
      if (!inVis(x / W, y / H)) return;
      var a = 0.16 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.5 + f.phase));
      ctx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(x, y, f.size * 2.6 * U, f.size * 1.05 * U, f.angle, 0, 6.2832);
      ctx.fill();
    });
  }

  /* ---------- 7. painted sea life in the map's own style ----------
     Raster sprites painted to match the approved map (isometric
     hand-painted fantasy, same materials and light as its towers),
     cut out with transparency. No flat vector shapes. */
  var SEA_SPRITE_SRC = {
    ship: assetURL("assets/world-map/ship.webp"),
    fishing: assetURL("assets/world-map/fishing.webp"),
    dragon: assetURL("assets/world-map/dragon.webp"),
    kraken: assetURL("assets/world-map/kraken.webp"),
    fish: assetURL("assets/world-map/fish.webp")
  };
  var SEA_SPRITES = {};
  Object.keys(SEA_SPRITE_SRC).forEach(function (name) {
    var img = new Image();
    img.onload = function () { if (isOpen) draw(); };
    img.src = SEA_SPRITE_SRC[name];
    SEA_SPRITES[name] = img;
  });
  function drawSprite(name, cx, cy, widthFrac, dir, rot, alpha) {
    if (!inVis(cx, cy)) return;
    var img = SEA_SPRITES[name];
    if (!img || !img.complete || !img.naturalWidth) return;
    var w = widthFrac * W;
    var h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.translate(cx * W, cy * H);
    ctx.rotate(rot || 0);
    ctx.scale(dir < 0 ? -1 : 1, 1);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function hullWater(cx, cy, widthFrac, dir) {
    var w = widthFrac * W;
    ctx.save();
    ctx.fillStyle = "rgba(4,90,120,0.20)";
    ctx.beginPath();
    ctx.ellipse(cx * W, cy * H + w * 0.34, w * 0.42, w * 0.10, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.50)";
    ctx.lineWidth = 2 * U;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(cx * W - dir * w * 0.30, cy * H + w * 0.38, w * 0.30, w * 0.075, 0, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx * W - dir * w * 0.52, cy * H + w * 0.43, w * 0.34, w * 0.085, 0, 0.35, Math.PI - 0.35);
    ctx.stroke();
    ctx.restore();
  }
  function drawBoats() {
    // fish schools first, slightly translucent as if under clear water,
    // on sea-only elliptical lanes that never touch land
    FISH_SCHOOLS.forEach(function (school) {
      var ang = school.phase + (t / school.period) * 6.2832;
      var cx = school.cx + Math.cos(ang) * school.rx;
      var cy = school.cy + Math.sin(ang) * school.ry;
      var dir = -Math.sin(ang) >= 0 ? 1 : -1;
      var rot = Math.cos(ang) * 0.05 * dir;
      drawSprite("fish", cx, cy, school.width, dir, rot, 0.86);
    });
    // sea dragon patrolling the open water left of the volcano
    var dragonDir = Math.cos(t * 0.045) >= 0 ? 1 : -1;
    drawSprite("dragon",
      0.088 + Math.sin(t * 0.045) * 0.014,
      0.335 + Math.cos(t * 0.07) * 0.008 + Math.sin(t * 0.9) * 0.0025,
      0.094, dragonDir, Math.sin(t * 0.8) * 0.012, 1);
    // kraken in the open channel above the purple bridge
    drawSprite("kraken",
      0.652 + Math.sin(t * 0.05) * 0.006,
      0.108 + Math.sin(t * 0.55) * 0.004,
      0.062, 1, Math.sin(t * 0.6) * 0.018, 0.97);
    // ships on open-water lanes, gentle bob and roll
    SHIPS.forEach(function (b, idx) {
      var frac = ((t / b.period) + b.phase) % 1;
      var p = 0.5 - 0.5 * Math.cos(frac * 6.2832);
      var cx = b.ax + (b.bx - b.ax) * p;
      var cy = b.ay + (b.by - b.ay) * p + Math.sin(t * 1.05 + idx * 2.1) * 0.0022;
      var vx = Math.sin(frac * 6.2832) * (b.bx - b.ax);
      var dir = vx >= 0 ? 1 : -1;
      hullWater(cx, cy, b.width, dir);
      drawSprite(b.kind, cx, cy, b.width, dir, Math.sin(t * 0.9 + idx * 2.1) * 0.014, 1);
    });
  }

  
/* ---------- mây phủ map chưa mở ----------
   Mây chỉ phủ phần đất và tháp của từng đảo, mép mây mềm và
   không tràn kín mặt biển. Map 2 mở thì mây kéo sang phải
   rồi tan trong 2,8 giây đúng một lần. */
var VOLCANO_POLY = [
  [0.295,0.255],[0.32,0.17],[0.375,0.105],[0.435,0.06],[0.485,0.055],
  [0.54,0.10],[0.59,0.165],[0.62,0.24],[0.605,0.315],[0.545,0.365],
  [0.465,0.385],[0.385,0.375],[0.32,0.325]
];
var DEMON_POLY = [
  [0.685,0.255],[0.705,0.165],[0.75,0.09],[0.805,0.025],[0.86,0.03],
  [0.91,0.11],[0.94,0.20],[0.935,0.285],[0.89,0.355],[0.82,0.385],
  [0.745,0.37],[0.70,0.32]
];
var DESERT_CLOUD_POLY = [
  [0.305,0.79],[0.335,0.72],[0.385,0.685],[0.455,0.675],[0.525,0.695],
  [0.59,0.73],[0.645,0.79],[0.67,0.86],[0.645,0.93],[0.575,0.975],
  [0.49,0.99],[0.405,0.985],[0.335,0.945],[0.30,0.875]
];
var SNOW_CLOUD_POLY = [
  [0.395,0.57],[0.425,0.475],[0.475,0.41],[0.535,0.365],[0.60,0.355],
  [0.665,0.39],[0.725,0.43],[0.785,0.49],[0.815,0.57],[0.80,0.66],
  [0.74,0.72],[0.66,0.72],[0.575,0.685],[0.49,0.65],[0.42,0.625]
];
var CLOUD_REGIONS = [
  {key:"desert",poly:DESERT_CLOUD_POLY,seed:11},
  {key:"snow",poly:SNOW_CLOUD_POLY,seed:23},
  {key:"volcano",poly:VOLCANO_POLY,seed:37},
  {key:"demon",poly:DEMON_POLY,seed:51}
];
function polyBounds(poly){
  var b={x0:1,y0:1,x1:0,y1:0};
  poly.forEach(function(p){b.x0=Math.min(b.x0,p[0]);b.y0=Math.min(b.y0,p[1]);b.x1=Math.max(b.x1,p[0]);b.y1=Math.max(b.y1,p[1]);});
  return b;
}
function cloudPuff(c,x,y,r,alpha){
  var g=c.createRadialGradient(x,y-r*0.18,r*0.08,x,y,r);
  g.addColorStop(0,"rgba(255,255,255,"+(0.94*alpha).toFixed(3)+")");
  g.addColorStop(0.58,"rgba(244,249,255,"+(0.87*alpha).toFixed(3)+")");
  g.addColorStop(0.84,"rgba(218,232,246,"+(0.58*alpha).toFixed(3)+")");
  g.addColorStop(1,"rgba(205,225,242,0)");
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill();
}
function pointInPoly(x,y,poly){
  var inside=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
    var xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
  }
  return inside;
}
function cloudPuffsFor(region){
  if(region.puffs)return region.puffs;
  var b=polyBounds(region.poly);
  var local=mulberry32(20261224+region.seed*997);
  var puffs=[];
  for(var y=b.y0;y<=b.y1;y+=0.026){
    for(var x=b.x0;x<=b.x1;x+=0.016){
      var px=x+(local()-0.5)*0.014;
      var py=y+(local()-0.5)*0.018;
      if(!pointInPoly(px,py,region.poly))continue;
      puffs.push({x:px,y:py,r:21+local()*17,phase:local()*6.28,
        alpha:0.88+local()*0.12});
    }
  }
  /* Thêm một lớp tâm mây lệch nhẹ để mặt mây dày, không lộ
     khe hình học và không cần mảng trắng cắt cạnh thẳng. */
  var extra=[];
  puffs.forEach(function(p){
    extra.push({x:p.x+0.008,y:p.y+0.010,r:p.r*0.78,
      phase:p.phase+1.7,alpha:0.82});
  });
  region.puffs=puffs.concat(extra);
  return region.puffs;
}
/* Mây từng vùng vẽ SẴN một lần ra canvas riêng rồi dán
   lại mỗi khung (0.2.60). Trước đây mỗi khung vẽ lại
   hàng trăm radial gradient của 4 vùng mây, đây là
   nguyên nhân chính bản đồ tụt xuống dưới 20 FPS trên
   điện thoại và dưới 10 FPS trên tablet. Cả vùng trôi
   nhẹ nguyên khối thay cho từng cục mây riêng lẻ. */
function cloudCanvasFor(region){
  if(region.canvas)return region.canvas;
  var b=polyBounds(region.poly),pad=0.05;
  var bw=(b.x1-b.x0)+pad*2,bh=(b.y1-b.y0)+pad*2;
  var cv=document.createElement("canvas");
  cv.width=768;cv.height=Math.max(2,Math.round(768*bh/bw));
  var c=cv.getContext("2d");
  var sx=cv.width/bw,sy=cv.height/bh;
  cloudPuffsFor(region).forEach(function(p){
    cloudPuff(c,(p.x-(b.x0-pad))*sx,(p.y-(b.y0-pad))*sy,
      p.r/1000*sx,p.alpha*0.92);
  });
  region.canvas=cv;
  region.cb={x0:b.x0-pad,y0:b.y0-pad,w:bw,h:bh};
  return cv;
}
function drawCloudRegion(region,amount,shift){
  if(amount<=0.01)return;
  var cv=cloudCanvasFor(region),cb=region.cb;
  if(!regionVis(cb.x0+shift,cb.y0,cb.x0+shift+cb.w,cb.y0+cb.h))
    return;
  var drift=Math.sin(t*0.10+region.seed)*0.0018*W;
  ctx.globalAlpha=Math.min(1,amount);
  ctx.drawImage(cv,(cb.x0+shift)*W+drift,cb.y0*H,cb.w*W,cb.h*H);
  ctx.globalAlpha=1;
}
function drawClouds(){
  var desertAmount=cloudState.desert,desertShift=0;
  if(revealStart){
    var p=Math.min(1,(performance.now()-revealStart)/2800);
    var e=1-Math.pow(1-p,3);
    desertAmount=1-e;desertShift=e*0.34;
    if(p>=1){revealStart=0;cloudState.desert=0;desertAmount=0;
      if(window.__worldMapRevealDone)window.__worldMapRevealDone();}
  }
  CLOUD_REGIONS.forEach(function(region){
    if(region.key==="desert")drawCloudRegion(region,desertAmount,desertShift);
    else drawCloudRegion(region,cloudState[region.key],0);
  });
}

/* ---------- frame ---------- */
  function draw() {
    if (!W || !view.vw) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, view.vw, view.vh);
    ctx.translate(view.x, view.y);
    if (!reducedMotion) {
      if (fx.sea) drawSea();
      if (fx.grass) drawGrass();
      if (fx.sand) drawSand();
      if (fx.snow) drawSnow();
      if (fx.volcano) drawVolcano();
      if (fx.demon) drawDemon();
      if (fx.boats) drawBoats();
    }
    drawClouds();
    viewDirty = false;
  }

  function resize() {
    var vw = stage.clientWidth || window.innerWidth;
    var vh = stage.clientHeight || window.innerHeight;
    if (!vw || !vh) return;
    view.vw = vw; view.vh = vh;
    if (!view.mapW) { view.mapW = vw; view.mapH = vh; }
    W = view.mapW; H = view.mapH; U = W / 1000;
    /* DPR canvas hiệu ứng: điện thoại trần 1, tablet
       trần 1,25, máy tính trần 1,5. Mật độ hạt phụ theo diện tích
       khung nhìn: điện thoại vẽ 1/3 số hạt biển/tuyết,
       tablet 1/2, máy tính đủ như cũ. */
    var coarse = window.matchMedia &&
      window.matchMedia("(pointer:coarse)").matches;
    dpr = Math.min(window.devicePixelRatio || 1,
      vw <= 760 ? 1 : (coarse || vw <= 1100) ? 1.25 : 1.5);
    var area = vw * vh / (1280 * 720);
    stride = area >= 0.9 ? 1 : area >= 0.5 ? 2 : 3;
    var cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
    }
    updateVis();
    if (isOpen) draw();
  }
  if (window.ResizeObserver) new ResizeObserver(function () {
    if (isOpen) resize();
  }).observe(stage);
  window.addEventListener("resize", function () {
    if (isOpen) resize();
  });

  /* Vòng vẽ CHỈ chạy khi bản đồ đang mở, đóng bản đồ là
     hủy hẳn requestAnimationFrame. Hiệu ứng môi trường
     trên mobile/tablet vẽ 30 khung/giây là đủ êm, riêng
     lúc kéo/phóng bản đồ thì vẽ mọi khung để mây và hạt
     bám đúng ảnh. Máy tính giữ 60 khung/giây. */
  var last = performance.now();
  function loop(now) {
    rafId = 0;
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    t += dt;
    var coarse = window.matchMedia &&
      window.matchMedia("(pointer:coarse)").matches;
    var minGap = (coarse || view.vw <= 1100) ? 32 : 0;
    if (viewDirty || now - lastDraw >= minGap) {
      lastDraw = now;
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }
  function startLoop() {
    if (rafId || !running) return;
    last = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------- điều khiển từ game ---------- */
function setRunning(v) {
  isOpen = !!v;
  running = !!v && !reducedMotion;
  last = performance.now();
  if (isOpen) {
    resize();
    draw();
    startLoop();
  } else if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}
window.__worldMapFx = {
  start: function (state) {
    cloudState = {
      desert: state && state.desertCloud ? 1 : 0,
      snow: state && state.snowCloud !== undefined ? (state.snowCloud ? 1 : 0) : 1,
      volcano: 1, demon: 1
    };
    revealStart = state && state.revealDesert ? performance.now() : 0;
    setRunning(true);
  },
  stop: function () { setRunning(false); },
  /* khung nhìn từ world-map.js: pan/zoom gọi vào đây,
     canvas hiệu ứng vẽ lệch theo đúng vị trí ảnh */
  setView: function (v) {
    view = {x:v.x, y:v.y, mapW:v.mapW, mapH:v.mapH,
      vw:v.vw, vh:v.vh};
    W = view.mapW; H = view.mapH; U = W / 1000;
    updateVis();
    viewDirty = true;
    if (isOpen && reducedMotion) draw();
    else startLoop();
  },
  draw: draw,
  resize: resize,
  cloudState: function () { return Object.assign({}, cloudState); }
};
})();
