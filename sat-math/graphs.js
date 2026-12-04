/* DJ Math Numbers: small interactive graph engine. No outside code. */
(function () {
  "use strict";
  var C = { grid: "#e6ecf2", axis: "#8c9aab", text: "#5c6b7c", red: "#d64545", yellow: "#c9952a",
            green: "#22955a", blue: "#3567a8", white: "#ffffff", gray: "#a3adb9", navy: "#142446" };
  function fmt(v) {
    if (!isFinite(v)) return "?";
    var r = Math.round(v * 100) / 100;
    if (Math.abs(r - Math.round(r)) < 1e-9) r = Math.round(r);
    return String(r).replace("-", "−");
  }
  function niceStep(range, target) {
    var raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }
  var q = function (a, b, c) { return function (x) { return a * x * x + b * x + c; }; };

  /* One config per walkthrough. items(s) returns what to draw for state s. */
  var CFG = {
    "two-inequalities-shade": {
      view: [-2, 7, -1, 9],
      toggles: [{ id: "s1", label: "Shade y < 2x + 1", on: true }, { id: "s2", label: "Shade y > −x + 5", on: true },
                { id: "pts", label: "Plot the 4 choices", on: false }],
      thumb: { s1: true, s2: true, pts: true },
      items: function (s) {
        var it = [];
        if (s.s1) it.push({ t: "shade", test: function (x, y) { return y < 2 * x + 1; }, color: C.blue, a: 0.16 });
        if (s.s2) it.push({ t: "shade", test: function (x, y) { return y > -x + 5; }, color: C.red, a: 0.16 });
        it.push({ t: "fn", f: function (x) { return 2 * x + 1; }, color: C.blue, dash: true });
        it.push({ t: "fn", f: function (x) { return -x + 5; }, color: C.red, dash: true });
        if (s.pts) [[2, 3, "A"], [3, 4, "B"], [1, 5, "C"], [0, 6, "D"]].forEach(function (p) {
          it.push({ t: "pt", x: p[0], y: p[1], label: p[2], color: C.yellow });
        });
        return it;
      },
      readout: function (s) {
        return s.pts ? "Hover or tap a point. Which one sits inside the darkest region, and not on a dashed line?"
                     : "The darkest region is where both shadings overlap.";
      }
    },
    "quadratic-minimum-vertex": {
      view: [-1, 9, -2, 23],
      sliders: [{ id: "x", label: "x", min: 0, max: 8, step: 0.5, value: 1 }],
      toggles: [{ id: "v", label: "Mark the lowest point", on: false }],
      thumb: { x: 1, v: true },
      items: function (s) {
        var f = q(1, -8, 21), it = [{ t: "fn", f: f, color: C.red, w: 3 }];
        it.push({ t: "pt", x: s.x, y: f(s.x), color: C.yellow, label: "" });
        if (s.v) it.push({ t: "pt", x: 4, y: 5, color: C.green, label: "(4, 5)", r: 7 });
        return it;
      },
      readout: function (s) {
        var y = q(1, -8, 21)(s.x);
        return "f(" + fmt(s.x) + ") = <b>" + fmt(y) + "</b>" + (s.x === 4 ? " ← the smallest output" : ". Drag x to find the smallest output.");
      }
    },
    "function-shift-three-lines": {
      view: [-4, 8, -3, 15],
      sliders: [{ id: "x", label: "x", min: -2, max: 6, step: 0.5, value: 0 }],
      toggles: [{ id: "f", label: "Show f(x) = x² − 1", on: true }],
      thumb: { x: 5, f: true },
      items: function (s) {
        var it = [];
        if (s.f) it.push({ t: "fn", f: q(1, 0, -1), color: C.gray, dash: true });
        var g = function (x) { return (x - 2) * (x - 2) - 1 + 3; };
        it.push({ t: "fn", f: g, color: C.blue, w: 3 });
        it.push({ t: "pt", x: s.x, y: g(s.x), color: C.yellow, label: "" });
        return it;
      },
      readout: function (s) {
        var g = (s.x - 2) * (s.x - 2) + 2;
        return "g(" + fmt(s.x) + ") = f(" + fmt(s.x - 2) + ") + 3 = <b>" + fmt(g) + "</b>";
      }
    },
    "absolute-value-two-solutions": {
      view: [-2, 9, -2, 11],
      toggles: [{ id: "x", label: "Mark the crossings", on: false }],
      thumb: { x: true },
      items: function (s) {
        var it = [{ t: "fn", f: function (x) { return Math.abs(2 * x - 5); }, color: C.red, w: 3 },
                  { t: "fn", f: function (x) { return x + 1; }, color: C.blue, w: 3 }];
        if (s.x) { it.push({ t: "pt", x: 4 / 3, y: 7 / 3, color: C.green, label: "x = 4/3" });
                   it.push({ t: "pt", x: 6, y: 7, color: C.green, label: "x = 6" }); }
        return it;
      },
      readout: function (s) { return s.x ? "Crossings: <b>2</b>" : "Count where the blue line crosses the red V."; }
    },
    "rational-sum-equivalent-form": {
      view: [-6, 6, -8, 8],
      choices: { id: "c", label: "Overlay choice", options: ["A", "B", "C", "D"] },
      thumb: { c: "B" },
      fns: {
        A: function (x) { return 5 / (2 * x + 1); },
        B: function (x) { return (5 * x + 4) / ((x - 1) * (x + 2)); },
        C: function (x) { return (5 * x + 8) / ((x - 1) * (x + 2)); },
        D: function (x) { return 6 / ((x - 1) * (x + 2)); }
      },
      items: function (s) {
        var it = [{ t: "fn", f: function (x) { return 3 / (x - 1) + 2 / (x + 2); }, color: C.yellow, w: 6, a: 0.55 }];
        if (s.c) it.push({ t: "fn", f: CFG["rational-sum-equivalent-form"].fns[s.c], color: C.blue, w: 2.5, dash: true });
        return it;
      },
      readout: function (s) {
        if (!s.c) return "Pick a choice. The right one lands exactly on the yellow curve.";
        var g = CFG["rational-sum-equivalent-form"].fns[s.c], same = true;
        [-4.3, -1.1, 0.4, 2.7, 5.1].forEach(function (x) {
          if (Math.abs(g(x) - (3 / (x - 1) + 2 / (x + 2))) > 1e-9) same = false;
        });
        return "Choice " + s.c + (same ? " <b>sits exactly on the yellow curve.</b>" : " does not match the yellow curve.");
      }
    },
    "tangent-line-slider": {
      view: [-2, 7, -5, 14],
      sliders: [{ id: "k", label: "k", min: -8, max: 4, step: 0.5, value: 2 }],
      thumb: { k: -2 },
      items: function (s) {
        var it = [{ t: "fn", f: q(1, -4, 7), color: C.red, w: 3 },
                  { t: "fn", f: function (x) { return 2 * x + s.k; }, color: C.blue, w: 3 }];
        var d = 8 + 4 * s.k;
        if (d >= 0) { var r = Math.sqrt(d); [(6 - r) / 2, (6 + r) / 2].forEach(function (x, i) {
          if (d > 0 || i === 0) it.push({ t: "pt", x: x, y: 2 * x + s.k, color: d === 0 ? C.green : C.yellow, label: "" });
        }); }
        return it;
      },
      readout: function (s) {
        var d = 8 + 4 * s.k;
        if (d > 0) return "k = " + fmt(s.k) + ": the line crosses the parabola at <b>2</b> points.";
        if (d === 0) return "k = " + fmt(s.k) + ": the line <b>touches at exactly 1 point</b>, (3, 4).";
        return "k = " + fmt(s.k) + ": the line misses the parabola. <b>0</b> points.";
      }
    },
    "median-minus-mean-one-line": {
      view: [15, 95, -0.6, 2.4], noY: true, aspect: 0.42, xStep: 10,
      sliders: [{ id: "v", label: "First value", min: 20, max: 80, step: 1, value: 45 }],
      toggles: [{ id: "md", label: "Show median", on: true }, { id: "mn", label: "Show mean", on: true }],
      thumb: { v: 45, md: true, mn: true },
      data: function (v) { return [v, 58, 66, 72, 80, 82, 85, 88, 90]; },
      items: function (s) {
        var d = CFG["median-minus-mean-one-line"].data(s.v), it = [];
        var mean = d.reduce(function (a, b) { return a + b; }, 0) / 9;
        if (s.md) it.push({ t: "vline", x: 80, color: C.green, label: "median" });
        if (s.mn) it.push({ t: "vline", x: mean, color: C.red, label: "mean" });
        d.forEach(function (x) { it.push({ t: "pt", x: x, y: 0.6, color: C.yellow, label: String(x), r: 6 }); });
        return it;
      },
      readout: function (s) {
        var d = CFG["median-minus-mean-one-line"].data(s.v);
        var mean = d.reduce(function (a, b) { return a + b; }, 0) / 9;
        return "Median <b>80</b>, mean <b>" + fmt(mean) + "</b>, median − mean = <b>" + fmt(80 - mean) + "</b>. Drag the first value and watch the mean move.";
      }
    },
    "system-of-equations-product": {
      view: [-1, 8, -2, 14],
      toggles: [{ id: "x", label: "Mark the crossing", on: false }],
      thumb: { x: true },
      items: function (s) {
        var it = [{ t: "fn", f: function (x) { return 19 - 3 * x; }, color: C.red, w: 3, label: "3x + y = 19" },
                  { t: "fn", f: function (x) { return x + 3; }, color: C.blue, w: 3, label: "x − y = −3" }];
        if (s.x) it.push({ t: "pt", x: 4, y: 7, color: C.green, label: "(4, 7)", r: 7 });
        return it;
      },
      readout: function (s) { return s.x ? "x = 4 and y = 7. Now read the question again: it asks for x times y." : "Find where the two lines cross."; }
    },
    "circle-radius-expanded-form": {
      view: [-5, 11, -10, 6], equal: true,
      toggles: [{ id: "d", label: "Mark top and bottom", on: false }],
      thumb: { d: true },
      items: function (s) {
        var it = [{ t: "circ", h: 3, k: -2, r: 6, color: C.red, w: 3 }, { t: "pt", x: 3, y: -2, color: C.gray, label: "", r: 4 }];
        if (s.d) { it.push({ t: "seg", x1: 3, y1: 4, x2: 3, y2: -8, color: C.yellow, dash: true });
                   it.push({ t: "pt", x: 3, y: 4, color: C.green, label: "(3, 4)" });
                   it.push({ t: "pt", x: 3, y: -8, color: C.green, label: "(3, −8)" }); }
        return it;
      },
      readout: function (s) { return s.d ? "Top to bottom is 12 units. That is the diameter." : "Tap the top and bottom of the circle."; }
    },
    "quadratic-through-three-points-regression": {
      view: [-2, 4, -3, 12],
      sliders: [{ id: "a", label: "a", min: -5, max: 5, step: 0.5, value: 1 },
                { id: "b", label: "b", min: -8, max: 8, step: 0.5, value: 0 },
                { id: "c", label: "c", min: -5, max: 8, step: 0.5, value: 0 }],
      buttons: [{ label: "Run the regression", set: { a: 3, b: -5, c: 4 } }],
      thumb: { a: 3, b: -5, c: 4 },
      pts: [[0, 4], [1, 2], [2, 6]],
      items: function (s) {
        var it = [{ t: "fn", f: q(s.a, s.b, s.c), color: C.blue, w: 3 }];
        CFG["quadratic-through-three-points-regression"].pts.forEach(function (p) {
          it.push({ t: "pt", x: p[0], y: p[1], color: C.yellow, label: "(" + p[0] + ", " + p[1] + ")" });
        });
        return it;
      },
      readout: function (s) {
        var f = q(s.a, s.b, s.c), hit = 0;
        CFG["quadratic-through-three-points-regression"].pts.forEach(function (p) { if (Math.abs(f(p[0]) - p[1]) < 1e-9) hit++; });
        return "Curve hits <b>" + hit + " of 3</b> points. a + b + c = <b>" + fmt(s.a + s.b + s.c) + "</b>" +
               (hit === 3 ? ". All three fit." : ". Drag the sliders, or run the regression.");
      }
    },
    "digital-sat-calculators": {
      view: [-4, 4, -1, 7], noY: true,
      items: function () { return [{ t: "fn", f: q(0.35, 0, 0.8), color: C.red, w: 4 }, { t: "pt", x: 0, y: 0.8, color: C.green, label: "", r: 7 }]; }
    }
  };

  function Graph(box, cfg, opts) {
    this.box = box; this.cfg = cfg; this.thumb = !!(opts && opts.thumb);
    var s = {};
    (cfg.sliders || []).forEach(function (o) { s[o.id] = o.value; });
    (cfg.toggles || []).forEach(function (o) { s[o.id] = o.on; });
    if (cfg.choices) s[cfg.choices.id] = null;
    if (this.thumb && cfg.thumb) for (var k in cfg.thumb) s[k] = cfg.thumb[k];
    this.s = s; this.hover = null;
    this.cv = document.createElement("canvas"); this.cv.className = "gcv";
    this.cv.setAttribute("role", "img");
    this.cv.setAttribute("aria-label", this.thumb ? "Graph preview" : "Interactive graph. Use the controls below it.");
    box.appendChild(this.cv);
    if (!this.thumb) this.controls();
    var self = this;
    this.resize();
    if (window.ResizeObserver) new ResizeObserver(function () { self.resize(); }).observe(box);
    else window.addEventListener("resize", function () { self.resize(); });
    if (!this.thumb) {
      var mv = function (e) {
        var r = self.cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e;
        self.hover = { px: t.clientX - r.left, py: t.clientY - r.top }; self.overlay();
      };
      this.cv.addEventListener("pointermove", mv);
      this.cv.addEventListener("pointerdown", mv);
      this.cv.addEventListener("pointerleave", function () { self.hover = null; self.overlay(); });
    }
  }
  Graph.prototype.controls = function () {
    var cfg = this.cfg, self = this, wrap = document.createElement("div"); wrap.className = "gctl";
    (cfg.sliders || []).forEach(function (o) {
      var l = document.createElement("label"); l.className = "gsl";
      l.innerHTML = '<span class="gsn">' + o.label + '</span><input type="range" min="' + o.min + '" max="' + o.max +
        '" step="' + o.step + '" value="' + o.value + '"><output>' + fmt(o.value) + "</output>";
      var inp = l.querySelector("input"), out = l.querySelector("output");
      inp.addEventListener("input", function () { self.s[o.id] = parseFloat(inp.value); out.textContent = fmt(self.s[o.id]); self.draw(); });
      o.el = inp; o.out = out; wrap.appendChild(l);
    });
    var row = document.createElement("div"); row.className = "gbtns";
    (cfg.toggles || []).forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = "gtg"; b.textContent = o.label;
      b.setAttribute("aria-pressed", String(o.on));
      b.addEventListener("click", function () { self.s[o.id] = !self.s[o.id]; b.setAttribute("aria-pressed", String(self.s[o.id])); self.draw(); });
      row.appendChild(b);
    });
    if (cfg.choices) {
      var lab = document.createElement("span"); lab.className = "gsn"; lab.textContent = cfg.choices.label; row.appendChild(lab);
      var bs = [];
      cfg.choices.options.forEach(function (op) {
        var b = document.createElement("button"); b.type = "button"; b.className = "gtg gch"; b.textContent = op;
        b.setAttribute("aria-pressed", "false"); bs.push(b);
        b.addEventListener("click", function () {
          self.s[cfg.choices.id] = self.s[cfg.choices.id] === op ? null : op;
          bs.forEach(function (x) { x.setAttribute("aria-pressed", String(self.s[cfg.choices.id] === x.textContent)); });
          self.draw();
        });
        row.appendChild(b);
      });
    }
    (cfg.buttons || []).forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = "gtg gact"; b.textContent = o.label;
      b.addEventListener("click", function () {
        (cfg.sliders || []).forEach(function (sl) {
          if (o.set[sl.id] !== undefined) { self.s[sl.id] = o.set[sl.id]; sl.el.value = o.set[sl.id]; sl.out.textContent = fmt(o.set[sl.id]); }
        });
        self.draw();
      });
      row.appendChild(b);
    });
    if (row.childNodes.length) wrap.appendChild(row);
    this.ro = document.createElement("p"); this.ro.className = "gro"; this.ro.setAttribute("aria-live", "polite");
    wrap.appendChild(this.ro);
    this.box.appendChild(wrap);
  };
  Graph.prototype.resize = function () {
    var cfg = this.cfg, v = cfg.view, w = this.box.clientWidth || 300;
    var asp = cfg.equal ? (v[3] - v[2]) / (v[1] - v[0]) : (cfg.aspect || 0.62);
    var h = Math.round(w * asp);
    if (this.thumb) h = Math.round(w * 0.42);
    else if (h > 460 && !cfg.equal) h = 460;
    if (w === this.w && h === this.h) return;
    var dpr = window.devicePixelRatio || 1;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = w * dpr; this.cv.height = h * dpr; this.cv.style.height = h + "px";
    this.draw();
  };
  Graph.prototype.X = function (x) { var v = this.cfg.view; return (x - v[0]) / (v[1] - v[0]) * this.w; };
  Graph.prototype.Y = function (y) { var v = this.cfg.view; return this.h - (y - v[2]) / (v[3] - v[2]) * this.h; };
  Graph.prototype.ix = function (px) { var v = this.cfg.view; return v[0] + px / this.w * (v[1] - v[0]); };
  Graph.prototype.iy = function (py) { var v = this.cfg.view; return v[2] + (this.h - py) / this.h * (v[3] - v[2]); };
  Graph.prototype.draw = function () {
    if (!this.w) return;
    var cfg = this.cfg, v = cfg.view, self = this;
    if (!this.buf) this.buf = document.createElement("canvas");
    var b = this.buf; b.width = this.cv.width; b.height = this.cv.height;
    var g = b.getContext("2d"); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, this.w, this.h);
    var xs = cfg.xStep || niceStep(v[1] - v[0], this.thumb ? 6 : 9), ys = niceStep(v[3] - v[2], this.thumb ? 4 : 7);
    if (cfg.equal) ys = xs;
    g.lineWidth = 1; g.strokeStyle = C.grid;
    for (var x = Math.ceil(v[0] / xs) * xs; x <= v[1]; x += xs) { g.beginPath(); g.moveTo(Math.round(this.X(x)) + .5, 0); g.lineTo(Math.round(this.X(x)) + .5, this.h); g.stroke(); }
    if (!cfg.noY) for (var y = Math.ceil(v[2] / ys) * ys; y <= v[3]; y += ys) { g.beginPath(); g.moveTo(0, Math.round(this.Y(y)) + .5); g.lineTo(this.w, Math.round(this.Y(y)) + .5); g.stroke(); }
    var items = cfg.items(this.s);
    items.forEach(function (it) {
      if (it.t !== "shade") return;
      g.fillStyle = it.color; g.globalAlpha = it.a || 0.15;
      var st = self.thumb ? 3 : 4;
      for (var px = 0; px < self.w; px += st) for (var py = 0; py < self.h; py += st)
        if (it.test(self.ix(px + st / 2), self.iy(py + st / 2))) g.fillRect(px, py, st, st);
      g.globalAlpha = 1;
    });
    g.strokeStyle = C.axis; g.lineWidth = 1.5;
    if (v[0] < 0 && v[1] > 0 && !cfg.noY) { g.beginPath(); g.moveTo(this.X(0), 0); g.lineTo(this.X(0), this.h); g.stroke(); }
    var ay = (v[2] < 0 && v[3] > 0) ? this.Y(0) : (cfg.noY ? this.Y(0) : null);
    if (ay !== null) { g.beginPath(); g.moveTo(0, ay); g.lineTo(this.w, ay); g.stroke(); }
    if (!this.thumb) {
      g.fillStyle = C.text; g.font = "700 11px Inter,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "top";
      var ly = ay === null ? this.h - 16 : Math.min(this.h - 14, ay + 4);
      for (x = Math.ceil(v[0] / xs) * xs; x <= v[1]; x += xs) if (Math.abs(x) > 1e-9 || cfg.noY) g.fillText(fmt(x), this.X(x), ly);
      if (!cfg.noY) { g.textAlign = "left"; g.textBaseline = "middle";
        var lx = (v[0] < 0 && v[1] > 0) ? this.X(0) + 5 : 4;
        for (y = Math.ceil(v[2] / ys) * ys; y <= v[3]; y += ys) if (Math.abs(y) > 1e-9) g.fillText(fmt(y), lx, this.Y(y)); }
    }
    items.forEach(function (it) {
      g.globalAlpha = it.a || 1; g.strokeStyle = it.color; g.lineWidth = (it.w || 2.5) * (self.thumb ? 0.8 : 1);
      g.setLineDash(it.dash ? [8, 6] : []); g.lineCap = "round"; g.lineJoin = "round";
      if (it.t === "fn") {
        var n = Math.max(200, self.w * 2), prev = null, span = v[3] - v[2];
        g.beginPath();
        for (var i = 0; i <= n; i++) {
          var xx = v[0] + (v[1] - v[0]) * i / n, yy = it.f(xx);
          if (!isFinite(yy) || Math.abs(yy) > 1e4 || (prev !== null && Math.abs(yy - prev) > span * 1.5 &&
              (Math.sign(yy - (v[2] + v[3]) / 2) !== Math.sign(prev - (v[2] + v[3]) / 2)))) { prev = null; continue; }
          var cy = Math.max(-2 * self.h, Math.min(3 * self.h, self.Y(yy)));
          if (prev === null) g.moveTo(self.X(xx), cy); else g.lineTo(self.X(xx), cy);
          prev = yy;
        }
        g.stroke();
      } else if (it.t === "circ") {
        g.beginPath(); g.ellipse(self.X(it.h), self.Y(it.k), Math.abs(self.X(it.h + it.r) - self.X(it.h)), Math.abs(self.Y(it.k + it.r) - self.Y(it.k)), 0, 0, Math.PI * 2); g.stroke();
      } else if (it.t === "seg") {
        g.beginPath(); g.moveTo(self.X(it.x1), self.Y(it.y1)); g.lineTo(self.X(it.x2), self.Y(it.y2)); g.stroke();
      } else if (it.t === "vline") {
        g.beginPath(); g.moveTo(self.X(it.x), 0); g.lineTo(self.X(it.x), self.h); g.setLineDash([6, 5]); g.stroke();
        if (!self.thumb) { g.setLineDash([]); g.fillStyle = it.color; g.font = "800 12px Inter,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "top";
          g.fillText(it.label + " " + fmt(it.x), self.X(it.x), 8); }
      }
      g.setLineDash([]); g.globalAlpha = 1;
    });
    items.forEach(function (it) {
      if (it.t !== "pt") return;
      var r = (it.r || 6) * (self.thumb ? 0.8 : 1);
      g.beginPath(); g.arc(self.X(it.x), self.Y(it.y), r + 2, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill();
      g.beginPath(); g.arc(self.X(it.x), self.Y(it.y), r, 0, Math.PI * 2); g.fillStyle = it.color; g.fill();
      if (it.label && !self.thumb && cfg.noY === undefined) {
        g.font = "800 13px Inter,system-ui,sans-serif"; g.textAlign = "left"; g.textBaseline = "bottom"; g.fillStyle = it.color;
        g.fillText(it.label, self.X(it.x) + r + 4, self.Y(it.y) - 3);
      }
    });
    this.items = items;
    if (this.ro && cfg.readout) this.ro.innerHTML = cfg.readout(this.s);
    this.overlay();
  };
  Graph.prototype.overlay = function () {
    var g = this.cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height); g.drawImage(this.buf, 0, 0);
    if (!this.hover) return;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var hx = this.hover.px, hy = this.hover.py, best = null, self = this, txt;
    (this.items || []).forEach(function (it) {
      if (it.t !== "pt") return;
      var d = Math.hypot(self.X(it.x) - hx, self.Y(it.y) - hy);
      if (d < 18 && (!best || d < best.d)) best = { d: d, it: it };
    });
    if (best) { txt = "(" + fmt(best.it.x) + ", " + fmt(best.it.y) + ")"; hx = this.X(best.it.x); hy = this.Y(best.it.y);
      if (this.cfg.noY) txt = fmt(best.it.x); }
    else {
      txt = this.cfg.noY ? fmt(this.ix(hx)) : "(" + fmt(Math.round(this.ix(hx) * 10) / 10) + ", " + fmt(Math.round(this.iy(hy) * 10) / 10) + ")";
      g.strokeStyle = "rgba(20,36,70,.28)"; g.lineWidth = 1; g.setLineDash([3, 4]);
      g.beginPath(); g.moveTo(hx, 0); g.lineTo(hx, this.h); if (!this.cfg.noY) { g.moveTo(0, hy); g.lineTo(this.w, hy); } g.stroke(); g.setLineDash([]);
    }
    g.font = "800 13px Inter,system-ui,sans-serif";
    var tw = g.measureText(txt).width + 16, bx = Math.min(this.w - tw - 4, hx + 12), by = Math.max(4, hy - 34);
    g.fillStyle = best ? "#e0b458" : C.navy; g.beginPath();
    if (g.roundRect) g.roundRect(bx, by, tw, 24, 8); else g.rect(bx, by, tw, 24);
    g.fill(); g.fillStyle = best ? C.navy : "#ffffff"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(txt, bx + 8, by + 12);
  };
  window.DJGraph = {
    mount: function (el, slug, thumb) { var cfg = CFG[slug]; if (cfg && el) return new Graph(el, cfg, { thumb: thumb }); }
  };
})();
