(function () {
  var F = window.RF, kf = F.kf, win = F.win, set = F.set, seg = F.seg, box = F.$("set"), k = box.dataset.cut, phone = k === "m", wide = k === "w";
  // layout in page pixels: M margin, C column, Z top of the area under the search bar, A its height
  var M = phone ? 18 : 20, C = phone ? 354 : wide ? 1280 : 920, TOP = 12, BAR = phone ? 79 : 56, Z = TOP + BAR + (phone ? 14 : 16), A = (phone ? 510 : wide ? 508 : 504) - Z - 12;
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; (into || box).appendChild(e); return e; }
  // a piece: pictures [name, x, y, width, height] on one layer, made smaller only when it is taller than the area
  function piece(items) {
    var p = el("div", "p"), h = 0;
    items.forEach(function (i) { var im = el("img", "", p); im.src = "assets/pieces/" + i[0] + ".webp"; im.alt = ""; im.style.cssText = "left:" + i[1] + "px;top:" + i[2] + "px;width:" + i[3] + "px;height:" + i[4] + "px" + (i[5] ? ";border-radius:" + i[5] : ""); h = Math.max(h, i[2] + i[4]); });
    p.s = Math.min(1, A / h); p.x = M + (C - C * p.s) / 2; p.y = Z; p.w = C; return p;
  }
  function one(n, h) { return piece([[k + "-" + n, 0, 0, C, h]]); }
  var cs = C / (phone ? 326 : wide ? 1212 : 852), ch = (phone ? 243.25 : 171.56) * cs, tag = phone ? [14, 113] : [24, 122];
  var lead = one("lead", phone ? 321.48 : wide ? 391.63 : 385.14), lic = piece([[k + "-card", 0, 0, C, ch], [k + "-lic", 0, ch + 14, C, phone ? 116.25 : 162.94]]);
    var rows = one("rows", phone ? 347.45 : 412.47), added = one("added", phone ? 347.45 : 412.47), prompt = one("prompt", phone ? 442.34 : wide ? 349.36 : 380.11), guide = one("guide", phone ? 333.56 : wide ? 366.66 : 393);
  var cols = phone ? 2 : wide ? 4 : 3, g = phone ? 12 : 16, tw = (C - g * (cols - 1)) / cols, th = tw * 322 / 516, wall = [];
  for (var i = 0; i < (wide ? 8 : 6); i++) wall.push(piece([["t" + i, (i % cols) * (tw + g), Math.floor(i / cols) * (th + g), tw, th, "12px"]]));
  var r1 = el("div", "ring", lic), r2 = el("div", "ring", lic);
  function put(e, x, y, w, h) { e.style.left = x + "px"; e.style.top = y + "px"; e.style.width = w + "px"; e.style.height = h + "px"; }
  put(r1, tag[0] * cs - 5, tag[1] * cs - 5, 195 * cs + 10, 27 * cs + 10); put(r2, (phone ? 16 : 26) - 5, ch + 14 + (phone ? 16 : 23) - 5, 186, 37);

  // the search bar stays for the whole film
  var bar = piece([[k + "-bar", 0, 0, C, BAR]]); bar.style.opacity = 1; bar.style.transform = "translate(" + M + "px," + TOP + "px)";
  var say = el("div", "", bar), noX = el("div", "", bar); say.id = "say"; noX.id = "noX";
  put(say, 20, phone ? 14 : 13, phone ? 270 : C - 90, phone ? 55 : 32); say.style.paddingTop = "3px"; put(noX, C - 60, 8, 50, BAR - 16);
  var IDEA = "an invoicing app with Stripe payments and login";

  var ptr = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ptr.id = "ptr"; ptr.setAttribute("viewBox", "0 0 24 24");
  ptr.innerHTML = '<path d="M3.2 2.4 19.6 12l-7.2 1.7-3.6 6.6z" fill="#121c22" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/>'; box.appendChild(ptr);

  // [piece, comes in, is gone]
  var SHOW = [[lic, 4.0, 8.6], [rows, 8.6, 11.25], [added, 11.05, 13.6], [prompt, 13.6, 18.6], [guide, 18.6, 23.1]];
  function at(p, x, y) { return [p.x + x * p.s, p.y + y * p.s]; }
  var add = phone ? at(rows, 100, 300) : at(rows, C - 94, 126), claude = phone ? at(prompt, 180, 286) : at(prompt, wide ? 230 : 170, wide ? 299 : 330);
  var PTR = [[9.4, [add[0] - (phone ? 40 : 200), add[1] + (phone ? 60 : 150)]], [10.7, add], [12.2, add], [14.6, [claude[0] + (phone ? 90 : 260), claude[1] + 60]], [16.6, claude], [18, claude]];
  var CLICKS = [11.0, 17.1];
  function show(p, t, a, b, quickIn, quickOut) {
    var i = quickIn ? seg(t, a, a + .2, "out") : seg(t, a + .12, a + .85, "out"), o = quickOut ? (t >= b ? 1 : 0) : seg(t, b - .38, b, "io");
    var g = quickIn ? 1 : .965 + .035 * i;   // grows from its top edge: always inside the frame, however tall
    set(p, { op: i * (1 - o), x: p.x + (p.w * p.s * (1 - g)) / 2, y: p.y + 10 * (1 - (quickIn ? 1 : i)) - 8 * o, s: p.s * g });
  }
  function renderAt(t) {
    // the first frame is the last one: the film repeats without a join
    if (t < 15) show(lead, t, -5, 4.05); else show(lead, t, 28.85, 99);
    SHOW.forEach(function (s) { show(s[0], t, s[1], s[2], s[0] === added, s[0] === rows); });
    wall.forEach(function (p, i) { show(p, t, 23.05 + i * .09, 27.3); });
    set(r1, { op: win(t, 5.3, 8.6, .3, .2) }); set(r2, { op: win(t, 6.0, 8.6, .3, .2) });
    var n = t < 26.95 || t >= 28.6 ? IDEA.length : Math.floor(seg(t, 27.15, 28.6, "lin") * IDEA.length);
    say.textContent = n ? IDEA.slice(0, n) : "What do you want to build?"; say.style.color = n ? "#121c22" : "#58666d"; noX.style.opacity = n ? 0 : 1;
    var p = kf(t, PTR), press = 0, on = Math.max(win(t, 9.5, 12.0, .3, .3), win(t, 15.3, 18.2, .3, .3));
    CLICKS.forEach(function (c) { press = Math.max(press, Math.min(seg(t, c - .14, c, "io"), 1 - seg(t, c, c + .24, "out"))); });
    set(ptr, { op: on, x: p[0] - 4, y: p[1] - 3, s: 1 - .16 * press });
  }
  F.drive("root", renderAt);
})();
