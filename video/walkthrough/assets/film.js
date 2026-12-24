/* Seek-safe motion helpers, no library: every frame is a pure function of t (HyperFrames frame source). */
(function () {
  var E = {
    lin: function (x) { return x; },
    out: function (x) { return 1 - Math.pow(1 - x, 3); },
    io: function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    back: function (x) { var c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  };
  function seg(t, a, b, e) { if (t <= a) return 0; if (t >= b) return 1; return (E[e || "io"])((t - a) / (b - a)); }
  function mix(a, b, p) {
    if (Array.isArray(a)) { var o = []; for (var i = 0; i < a.length; i++) o.push(a[i] + (b[i] - a[i]) * p); return o; }
    return a + (b - a) * p;
  }
  // keys: [[time, value, ease-into-this-key?], ...]
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 0; i < keys.length - 1; i++) {
      var k0 = keys[i], k1 = keys[i + 1];
      if (t < k1[0]) return mix(k0[1], k1[1], seg(t, k0[0], k1[0], k1[2] || "io"));
    }
    return keys[keys.length - 1][1];
  }
  // opacity window: fade in over [a, a+fi], hold, fade out over [b-fo, b]
  function win(t, a, b, fi, fo) {
    if (fi === undefined) fi = 0.2; if (fo === undefined) fo = 0.2;
    if (t < a || t >= b) return 0;
    var i = fi > 0 ? seg(t, a, a + fi, "out") : 1, o = fo > 0 ? 1 - seg(t, b - fo, b, "io") : 1;
    return Math.min(i, o);
  }
  function $(id) { return document.getElementById(id); }
  function set(id, o) {
    var el = typeof id === "string" ? $(id) : id; if (!el) return;
    if (o.op !== undefined) el.style.opacity = String(Math.max(0, Math.min(1, o.op)));
    var tr = "";
    if (o.x !== undefined || o.y !== undefined) tr += "translate(" + (o.x || 0) + "px," + (o.y || 0) + "px) ";
    if (o.s !== undefined) tr += "scale(" + o.s + ") ";
    if (o.tr) tr += o.tr;
    if (tr) el.style.transform = tr;
    if (o.clip !== undefined) el.style.clipPath = o.clip;
    if (o.txt !== undefined && el.textContent !== o.txt) el.textContent = o.txt;
  }
  // camera: view [cx, cy, z] in page coordinates (W x H page), applied to a page-sized layer with origin 0 0
  function cam(id, v, W, H) {
    set(id, { tr: "translate(" + (W / 2 - v[0] * v[2]) + "px," + (H / 2 - v[1] * v[2]) + "px) scale(" + v[2] + ")" });
  }
  // a highlight ring that draws on and off around a rect (page coordinates)
  function ring(id, t, a, b) { set(id, { op: win(t, a, b, 0.15, 0.25), s: 1 + 0.06 * (1 - seg(t, a, a + 0.3, "out")) }); }
  // the scene table for the animatic label and the scratch-VO subtitle
  function pick(t, rows) { var r = ""; for (var i = 0; i < rows.length; i++) if (t >= rows[i][0] && t < rows[i][1]) r = rows[i][2]; return r; }
  // drive renderAt from the HyperFrames frame-source API (docs/guides/frame-sources.md); hf-seek as a fallback
  function drive(hostId, renderAt) {
    var hf = window.__hyperframes;
    if (hf && hf.registerFrameSource) hf.registerFrameSource({ element: $(hostId), render: function (t) { renderAt(t); } });
    else window.addEventListener("hf-seek", function (e) { renderAt(e.detail.time); });
    renderAt(0);
  }
  window.RF = { drive: drive, E: E, seg: seg, kf: kf, win: win, set: set, cam: cam, ring: ring, pick: pick, $: $ };
})();
