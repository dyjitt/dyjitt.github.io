/* DJ Math Numbers: page behavior. Progress stays in this browser only. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var KEY = "djmn-solved-v1", TOTAL = 10;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return mem; } }
  var mem = [];
  function save(a) { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function solved(slug) { return load().indexOf(slug) >= 0; }
  function markSolved(slug) { var a = load(); if (a.indexOf(slug) < 0) { a.push(slug); save(a); } paintProgress(); }
  function paintProgress() {
    var n = load().length;
    document.querySelectorAll("[data-progress]").forEach(function (el) {
      var bar = el.querySelector(".pbar i"), t = el.querySelector(".ptext");
      if (bar) bar.style.width = Math.min(100, n / TOTAL * 100) + "%";
      if (t) t.textContent = n + " of " + TOTAL + " solved";
    });
    document.querySelectorAll(".tile[data-slug]").forEach(function (el) { el.classList.toggle("done", solved(el.getAttribute("data-slug"))); });
  }
  function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function burst(anchor) {
    if (reduced()) return;
    var r = anchor.getBoundingClientRect(), cols = ["#e0b458", "#4f708f", "#142446", "#22955a"];
    for (var i = 0; i < 26; i++) {
      var s = document.createElement("i"); s.className = "spark";
      s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px";
      s.style.background = cols[i % 4];
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d - 40 + "px");
      document.body.appendChild(s);
      setTimeout(function (el) { return function () { el.remove(); }; }(s), 900);
    }
  }

  /* Walkthrough page */
  var quiz = document.querySelector(".quiz");
  if (quiz) {
    var slug = quiz.getAttribute("data-slug"), ans = parseInt(quiz.getAttribute("data-ans"), 10);
    var btns = quiz.querySelectorAll(".opt"), fb = quiz.querySelector(".fb"), trap = document.querySelector(".trap");
    var reveal = document.querySelector("details.reveal"), done = false;
    function pick(i) {
      if (done) return;
      var b = btns[i];
      if (i === ans) {
        done = true; b.classList.add("right");
        btns.forEach(function (x, j) { if (j !== i) x.disabled = true; });
        fb.className = "fb ok"; fb.textContent = "Correct. Nice work.";
        if (reveal) reveal.open = true;
        markSolved(slug); burst(b);
      } else {
        b.classList.add("wrong"); b.disabled = true;
        fb.className = "fb no"; fb.textContent = "Not that one. Read the trap below, then try again.";
        if (trap) { trap.classList.remove("pulse"); void trap.offsetWidth; trap.classList.add("pulse"); }
      }
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
    document.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("input,textarea")) return;
      var k = "abcd".indexOf((e.key || "").toLowerCase());
      if (k >= 0 && btns[k] && !btns[k].disabled && !e.metaKey && !e.ctrlKey) pick(k);
    });
    if (solved(slug)) { fb.className = "fb ok"; fb.textContent = "You solved this one before. Try it again."; }
    var gbox = document.querySelector(".gbox");
    if (gbox && window.DJGraph) window.DJGraph.mount(gbox, slug, false);
  }

  /* Steps: one at a time */
  var steps = document.querySelector("ol.steps");
  if (steps) {
    var items = steps.querySelectorAll("li"), shown = 1, bar = document.querySelector(".stepbar");
    function paint() {
      items.forEach(function (li, i) { li.hidden = i >= shown; if (i === shown - 1) li.classList.add("fresh"); });
      if (bar) bar.hidden = shown >= items.length;
      var c = document.querySelector(".stepcount"); if (c) c.textContent = "Step " + shown + " of " + items.length;
    }
    if (items.length > 1 && bar) {
      bar.querySelector(".nextstep").addEventListener("click", function () { shown++; paint(); });
      bar.querySelector(".allsteps").addEventListener("click", function () { shown = items.length; paint(); });
      paint();
    }
  }

  /* Index: filter, search, thumbs, surprise */
  var grid = document.querySelector(".grid[data-filter]");
  if (grid) {
    var tiles = grid.querySelectorAll(".tile"), active = "All", term = "";
    function apply() {
      var shown = 0;
      tiles.forEach(function (t) {
        var ok = (active === "All" || t.getAttribute("data-topic") === active) &&
                 (!term || t.textContent.toLowerCase().indexOf(term) >= 0);
        t.hidden = !ok; if (ok) shown++;
      });
      var e = document.querySelector(".empty"); if (e) e.hidden = shown > 0;
    }
    document.querySelectorAll(".fchip").forEach(function (c) {
      c.addEventListener("click", function () {
        active = c.getAttribute("data-topic");
        document.querySelectorAll(".fchip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        apply();
      });
    });
    var sb = document.querySelector(".search input");
    if (sb) sb.addEventListener("input", function () { term = sb.value.trim().toLowerCase(); apply(); });
    if (window.DJGraph) tiles.forEach(function (t) {
      var th = t.querySelector(".thumb"); if (th) window.DJGraph.mount(th, t.getAttribute("data-slug"), true);
    });
    var sp = document.querySelector(".surprise");
    if (sp) sp.addEventListener("click", function () {
      var left = [], all = [];
      tiles.forEach(function (t) { var s = t.getAttribute("data-slug"); if (t.getAttribute("data-topic") !== "Test day") { all.push(t); if (!solved(s)) left.push(t); } });
      var pool = left.length ? left : all; location.href = pool[Math.floor(Math.random() * pool.length)].getAttribute("href");
    });
  }

  /* Calculator checker */
  var cc = document.querySelector(".calccheck");
  if (cc) {
    var sel = cc.querySelector("select"), out = cc.querySelector(".ccout");
    sel.addEventListener("change", function () {
      var o = sel.options[sel.selectedIndex], v = o.getAttribute("data-v");
      out.className = "ccout " + (v || "");
      out.textContent = v ? o.getAttribute("data-say") : "";
    });
  }

  /* Reading bar */
  var rb = document.querySelector(".readbar i");
  if (rb) {
    var upd = function () {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      rb.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + "%";
    };
    document.addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* Share */
  document.querySelectorAll(".share").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = location.href;
      if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { b.textContent = "Link copied"; }, function () {});
    });
  });

  paintProgress();
})();
