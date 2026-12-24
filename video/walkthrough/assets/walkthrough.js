(function () {
  var F = window.RF, kf = F.kf, win = F.win, set = F.set, seg = F.seg, W = 1680, H = 848;
  // typed states 00..23 (two letters a step) and 24 (the whole sentence)
  var typing = F.$("typing"), types = [];
  for (var i = 0; i <= 24; i++) { var im = new Image(); im.className = "type"; im.src = "assets/ui/type-" + String(i).padStart(2, "0") + ".jpg"; im.alt = ""; im.style.opacity = 0; typing.appendChild(im); types.push(im); }
  var wall = F.$("wall"), tpls = [];
  for (i = 0; i < 12; i++) { im = new Image(); im.className = "tpl"; im.src = "assets/ui/t" + String(i).padStart(2, "0") + ".jpg"; im.alt = ""; im.style.left = 33 + (i % 3) * 549 + "px"; im.style.top = 33 + Math.floor(i / 3) * 355 + "px"; wall.appendChild(im); tpls.push(im); }

  // the camera, in page coordinates [centre x, centre y, zoom]; one path through the whole search
  var HOME = [511, 552, 2.1];   // the first frame, and the last: the film repeats without a join
  var CAM = [[0, HOME], [1.0, HOME], [2.6, [511, 541, 2.2]], [4.7, [511, 541, 2.2]], [5.9, [720, 372, 1.4]], [9.0, [720, 372, 1.4]], [10.1, [690, 440, 2.05]],
    [13.2, [690, 440, 2.05]], [14.3, [720, 770, 1.36]], [17.9, [720, 770, 1.36]], [18.8, [720, 940, 1.42]], [20.6, [720, 940, 1.42]], [21.5, [720, 505, 1.95]], [23.3, [720, 505, 1.95]], [24.3, [720, 610, 1.95]], [26, [720, 610, 1.95]]];
  var GUIDE = [[25.7, [720, 330, 1.38]], [26.8, [720, 330, 1.38]], [29.0, [720, 700, 1.38]], [30, [720, 700, 1.38]]];
  // the pointer, in page coordinates, and when it clicks
  var PTR = [[3.7, [980, 640]], [4.5, [800, 498]], [14.4, [900, 860]], [15.2, [634, 698]], [16.0, [634, 698]], [16.9, [1240, 800]], [18.9, [1240, 1000]], [19.9, [1222, 1022]], [21.6, [900, 760]], [24.4, [900, 760]], [25.0, [540, 698]]];
  var CLICKS = [4.62, 15.35, 17.05, 20.35, 25.15];
  var PAGES = [["p1", 0, 4.72], ["p2", 4.72, 15.42], ["p3", 15.42, 17.12], ["p4", 17.12, 20.42], ["p5", 20.42, 25.6], ["p6", 25.6, 30.1]];

  function view(id, v) {   // keep the page's edges outside the window
    var z = v[2], hw = W / 2 / z, hh = H / 2 / z, x = Math.min(Math.max(v[0], hw), 1440 - hw), y = Math.min(Math.max(v[1], hh), 1080 - hh);
    set(id, { tr: "translate(" + (W / 2 - x * z) + "px," + (H / 2 - y * z) + "px) scale(" + z + ")" }); return [x, y, z];
  }
  function renderAt(t) {
    var cam = kf(t, CAM), g = kf(t, GUIDE), v;
    PAGES.forEach(function (p) {
      var on = t >= p[1] && t < p[2], fade = p[0] === "p2" || p[0] === "p5" || p[0] === "p6" ? .22 : 0;
      if (p[0] === "p1" && t > 32) { set("p1", { op: 1 }); view("p1", HOME); F.$("p1").style.zIndex = 1; return; }
      set(p[0], { op: on ? (fade ? seg(t, p[1], p[1] + fade, "out") : 1) : (fadeUnder(p, t) ? 1 : 0) });
      F.$(p[0]).style.zIndex = on ? 2 : 1;
      var q = view(p[0], p[0] === "p6" ? g : t > 30.2 ? HOME : cam); if (on) v = q;
    });
    var n = t < 1.5 ? 0 : t >= 3.75 ? 24 : Math.min(23, Math.floor((t - 1.5) / 2.25 * 24));
    types.forEach(function (im, i) { im.style.opacity = t >= 1.2 && t < 32 && i === n ? 1 : 0; });
    // pointer
    v = v || cam; var p = kf(t, PTR), shown = Math.max(win(t, 3.7, 5.0, .25, .2), win(t, 14.4, 17.7, .25, .3), win(t, 18.9, 20.8, .25, .2), win(t, 24.4, 25.55, .25, .15)), press = 0;
    CLICKS.forEach(function (c) { press = Math.max(press, Math.min(seg(t, c - .12, c, "io"), 1 - seg(t, c, c + .2, "out"))); });
    var ptr = F.$("ptr"); ptr.style.zIndex = 5; set(ptr, { op: shown, x: W / 2 + (p[0] - v[0]) * v[2] - 8, y: H / 2 + (p[1] - v[1]) * v[2] - 6, s: 1 - .2 * press });
    // the wall of templates
    var wo = Math.min(seg(t, 29.9, 30.15, "out"), 1 - seg(t, 32.45, 32.97, "io")); wall.style.zIndex = 3; set(wall, { op: wo });
    tpls.forEach(function (im, i) { var a = 29.95 + i * .06, k = seg(t, a, a + .6, "out"); set(im, { op: k, y: 60 * (1 - k) - 520 * seg(t, 30.9, 33.0, "io") }); });
  }
  // the page before stays underneath while the next one fades in
  function fadeUnder(p, t) { return t >= p[2] && t < p[2] + .24; }
  F.drive("root", renderAt);
})();
