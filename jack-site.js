/* Jack — the floating circle, site wide.
 *
 * One line in a page:  <script defer src="jack-site.js?v=20261207a"></script>
 *
 * Admin only for now. The admin flag is the site's own answer: app.js calls atlas_login and
 * sets ISADM from what the server returns, and the one line added in 1-app-y35.js exposes a
 * read of it. A normal student never sees the circle.
 *
 * The circle is absent on any question, exam or question-list screen, and closes if it was
 * open when one is reached. It sits bottom right, can be dragged anywhere, stays where it is
 * dropped, remembers the spot, and gets dizzy only when it is dragged fast.
 *
 * The chat itself is not connected yet: tapping it says so plainly, in Arabic and English.
 * Nothing here pretends to answer.
 */
(function () {
  "use strict";
  var FACE = ["data:image/webp;base64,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", "data:image/webp;base64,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", "data:image/webp;base64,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", "data:image/webp;base64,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"], DIZZY = "data:image/webp;base64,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";
  var HIDE_PREFIX = ["quiz:", "mist:", "qed:", "pg:", "part:", "sub:"];
  var HIDE_EXACT = ["mqz", "exam", "exams", "prac", "mod", "mid", "v3", "v3mid", "pcq", "srch",
    "rsl", "prog", "rnd", "rmod", "rsub", "rtype", "mist", "sections", "files", "reports", "hinbox"];
  var VER = "20261208x";
  /* ---- the switch ----
     Off means Jack is off the public site: no circle, no panel, nothing a student can reach.
     Every file stays where it is, the function and the books stay where they are, and turning
     him back on is this one line plus a version bump. Our own testing goes through the test
     path, which needs the admin session as well: add ?jk=test to the address.
     A student who types the test path still gets nothing, because isAdmin() is checked first. */
  var ON = false;
  function testPath() {
    try { return /[?&#]jk=test\b/.test(location.search + location.hash); } catch (e) { return false; }
  }
  function enabled() { return ON || (testPath() && isAdmin()); }
  var KEY = "atlas.jack.pos", ix = 0, fab = null, sheet = null, hidden = false, cycle = null, tok = 0;

  /* ---- the function is kept warm before the first question ----
     A cold instance spends about two seconds loading the books before it can search. The
     circle appears long before anyone types, so the load happens here, once, in the background;
     opening the chat tops it up again if the last warm was a while ago. Admin only, like
     everything else here, and it sends nothing but the same name and pin the app signs in with. */
  var FN = "https://aohuvtnukfkbebyrzdol.supabase.co/functions/v1/jack";
  var PUB = "sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV";
  var warmedAt = 0, warming = null;
  function creds() {
    try {
      var prof = JSON.parse(localStorage.getItem("atlas.profiles") || "{}");
      var cur = localStorage.getItem("atlas.cur") || "";
      var pr = prof[cur];
      if (pr && pr.name && pr.dh) return { name: pr.name, pin: pr.dh };
    } catch (e) {}
    return null;
  }
  function warm(force) {
    try {
      if (!isAdmin()) return null;
      var c = creds(); if (!c) return null;
      if (!force && Date.now() - warmedAt < 90000) return warming;
      if (warming) return warming;
      warmedAt = Date.now();
      warming = fetch(FN, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: PUB, Authorization: "Bearer " + PUB },
        body: JSON.stringify({ name: c.name, pin: c.pin, action: "warm" })
      }).then(function (r) { return r.json(); })
        .then(function (j) {
          try { console.info("[jack] warm " + (j && j.warm ? "ok" : "failed") + " ms=" + (j && j.ms) + " chunks=" + (j && j.chunks)); } catch (e) {}
          warming = null; return j;
        }, function () { warmedAt = 0; warming = null; return null; });
      return warming;
    } catch (e) { return null; }
  }

  /* Nothing is exposed by the app, so everything here is read off the page itself.
     Admin: the app calls atlas_login and the server answers with admin; we see that answer by
     watching the network, and fall back to the groups tab, which is built only for admins.
     Screen: positive markers only. The circle shows on a screen we recognise as safe, and
     nowhere else - an unrecognised screen means no circle. */
  var ADMIN = false, DIAG = { seen: 0, lastKeys: null, lastStatus: null, raw: null };

  function note(j) {
    DIAG.seen++;
    try { DIAG.lastStatus = j && j.status; DIAG.lastKeys = j ? Object.keys(j) : null; } catch (e) {}
    if (j && typeof j.admin !== "undefined") {
      ADMIN = !!j.admin;
      try { console.info("[jack] login answer: admin=" + ADMIN + " status=" + (j.status || "")); } catch (e) {}
    } else {
      try { console.warn("[jack] login answer has no admin field; keys=" + (DIAG.lastKeys || []).join(",") + " raw=" + JSON.stringify(j).slice(0, 200)); } catch (e) {}
    }
    try { check(); } catch (e) {}
  }
  try {
    var of = window.fetch;
    window.fetch = function (u, o) {
      var p = of.apply(this, arguments);
      try {
        var url = typeof u === "string" ? u : (u && u.url) || "";
        if (url.indexOf("atlas_login") >= 0) {
          p.then(function (r) {
            try { r.clone().json().then(note).catch(function () {}); } catch (e) {}
          }, function () {});
        }
      } catch (e) {}
      return p;
    };
  } catch (e) {}

  /* a question, an exam, or a list of questions */
  var Q_SEL = ".atl-q,.atl-qi,.atl-qt,.atl-exbox,.atl-exbtns,.atl-ext,.atl-exq,.ex-pg,.ex-sh,.atl-rqrow";

  function isAdmin() {
    if (ADMIN) return true;
    return !!document.querySelector('.atl-tabs [data-t="groups"]');
  }
  function onQuestionScreen() {
    try { return !!document.querySelector(Q_SEL); } catch (e) { return true; }
  }
  function rendered() {
    try {
      var a = document.querySelector("#app");
      if (!a || !a.children.length) return false;
      return !!document.querySelector(".atl-tabs") || a.innerText.trim().length > 0;
    } catch (e) { return false; }
  }
  function view() { return ""; }
  function isQuestion(v) { return onQuestionScreen(); }
  function show() {
    if (!enabled()) return false;
    if (!isAdmin()) return false;
    if (!rendered()) return false;
    if (onQuestionScreen()) return false;
    return true;
  }
  function css() {
    if (document.getElementById("jk-site-css")) return;
    var s = document.createElement("style");
    s.id = "jk-site-css";
    s.textContent = [
      "#jk-fab{position:fixed;z-index:14;width:58px;height:58px;padding:0;border-radius:50%;overflow:hidden;",
      "background:#fff;border:1.5px solid rgba(201,164,106,.75);box-shadow:0 10px 24px rgba(4,10,22,.35),0 2px 6px rgba(4,10,22,.25);",
      "display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;",
      "transition:box-shadow .15s ease,transform .18s ease;touch-action:none}",
      "#jk-fab img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;transition:opacity .16s ease;pointer-events:none}",
      "#jk-fab img.fade{opacity:.35}",
      "#jk-fab[hidden]{display:none}",
      "@keyframes jkFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}",
      "#jk-fab:not(.jk-drag) img{animation:jkFloat 4.2s ease-in-out infinite}",
      "@keyframes jkWobble{0%{transform:rotate(0) scale(1)}15%{transform:rotate(-14deg) scale(1.05)}30%{transform:rotate(12deg) scale(1.04)}",
      "45%{transform:rotate(-9deg) scale(1.03)}60%{transform:rotate(7deg) scale(1.02)}78%{transform:rotate(-3deg) scale(1.01)}100%{transform:rotate(0) scale(1)}}",
      "#jk-fab.dizzy img{animation:jkWobble .9s ease-in-out 2 both}",
      "@keyframes jkSettle{0%{transform:scale(1)}22%{transform:scale(1.12,.88)}46%{transform:scale(.93,1.07)}70%{transform:scale(1.03,.98)}100%{transform:scale(1)}}",
      "#jk-fab.settle{animation:jkSettle .58s cubic-bezier(.3,1.35,.4,1)}",
      "#jk-tip{position:fixed;z-index:13;max-width:min(72vw,300px);background:#fff;color:#12305c;border:1px solid #dbe6f7;",
      "border-radius:14px 14px 14px 4px;padding:9px 12px;font-size:13px;line-height:1.5;box-shadow:0 10px 26px rgba(4,10,22,.28);",
      "unicode-bidi:isolate;animation:jkTip .3s cubic-bezier(.2,1.2,.4,1) both}",
      "@keyframes jkTip{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}",
      "#jk-sheet{position:fixed;z-index:15;inset-inline:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-width:420px;margin:0 auto;",
      "background:#fff;border-radius:20px;box-shadow:0 18px 44px rgba(4,10,22,.4);padding:16px 16px 14px;direction:rtl;",
      "animation:jkIn .34s cubic-bezier(.2,1.25,.4,1) both}",
      "@keyframes jkIn{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}",
      "#jk-sheet.out{animation:jkOut .22s ease-in both}",
      "@keyframes jkOut{to{opacity:0;transform:translateY(12px) scale(.97)}}",
      "#jk-sheet h3{margin:0 0 6px;font-size:15px;color:#14284b}",
      "#jk-sheet p{margin:0;font-size:13px;line-height:1.6;color:#3c4c66}",
      "#jk-sheet .en{direction:ltr;text-align:left;margin-top:6px;color:#6b7c96;font-size:12.5px}",
      "#jk-sheet button{margin-top:12px;width:100%;padding:10px;border:0;border-radius:12px;background:#14284b;color:#fff;font-weight:700;font-size:14px}",
      "@media (prefers-reduced-motion:reduce){#jk-fab img,#jk-fab.dizzy img,#jk-fab.settle,#jk-sheet,#jk-sheet.out,#jk-tip{animation:none}}"
    ].join("");
    document.head.appendChild(s);
  }

  /* the app puts a full-height sidebar on the right on desktop; the circle must sit left of it */
  function railBox() {
    try {
      var t = document.querySelector(".atl-tabs");
      if (!t) return null;
      var r = t.getBoundingClientRect();
      if (r.width > window.innerWidth * 0.4) return null;
      if (r.height < window.innerHeight * 0.5) return null;
      if (r.left < window.innerWidth / 2) return null;
      return r;
    } catch (e) { return null; }
  }
  function place() {
    var s = load();
    if (s) { setXY(s.x, s.y); return; }
    var rail = railBox();
    fab.style.right = (rail ? Math.round(window.innerWidth - rail.left + 16) : 16) + "px";
    fab.style.bottom = (document.querySelector(".atl-tabs") ? 82 : 24) + "px";
    fab.style.left = "auto"; fab.style.top = "auto";
  }
  function size() { var r = fab.getBoundingClientRect(); return { w: r.width || 58, h: r.height || 58 }; }
  function clamp(x, y) {
    var s = size(), m = 4, rail = railBox();
    var maxX = rail ? Math.max(m, rail.left - s.w - 8) : window.innerWidth - s.w - m;
    return { x: Math.max(m, Math.min(maxX, x)), y: Math.max(m, Math.min(window.innerHeight - s.h - m, y)) };
  }
  function setXY(x, y) {
    var c = clamp(x, y);
    fab.style.left = Math.round(c.x) + "px"; fab.style.top = Math.round(c.y) + "px";
    fab.style.right = "auto"; fab.style.bottom = "auto";
  }
  function save() {
    try {
      var r = fab.getBoundingClientRect(), s = size();
      localStorage.setItem(KEY, JSON.stringify({
        x: r.left / Math.max(1, window.innerWidth - s.w),
        y: r.top / Math.max(1, window.innerHeight - s.h)
      }));
    } catch (e) {}
  }
  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!v || typeof v.x !== "number") return null;
      var s = size();
      return clamp(v.x * Math.max(1, window.innerWidth - s.w), v.y * Math.max(1, window.innerHeight - s.h));
    } catch (e) { return null; }
  }

  function face(name, ms) {
    var im = fab && fab.querySelector("img"); if (!im) return;
    var my = ++tok;
    im.classList.add("fade");
    setTimeout(function () { if (my === tok) { im.src = name; im.classList.remove("fade"); } }, 130);
    if (ms) setTimeout(function () { if (my === tok) { im.src = FACE[ix]; im.classList.remove("fade"); } }, ms);
  }
  function startCycle() {
    if (cycle) return;
    cycle = setInterval(function () {
      if (!fab || fab.hidden || fab.classList.contains("jk-drag")) return;
      if (sheet && !sheet.hidden) return;
      ix = (ix + 1) % FACE.length;
      face(FACE[ix], 0);
    }, 7000 + Math.random() * 3000);
  }

  function dizzy(level) {
    fab.classList.remove("dizzy"); void fab.offsetWidth; fab.classList.add("dizzy");
    face(DIZZY, Math.round(1100 + 900 * (level || 1)));
    var n = document.createElement("div");
    n.id = "jk-tip"; n.setAttribute("dir", "rtl");
    n.textContent = "هزّيتني يا دكتور. خلاص، سيبني أستقر.";
    document.body.appendChild(n);
    var r = fab.getBoundingClientRect(), w = Math.min(window.innerWidth * 0.72, 300);
    n.style.bottom = Math.round(window.innerHeight - r.top + 10) + "px";
    n.style.left = Math.round(Math.max(10, Math.min(r.left - w + r.width, window.innerWidth - w - 10))) + "px";
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 3600);
    setTimeout(function () { if (fab) fab.classList.remove("dizzy"); }, 2400);
  }
  function settle() {
    fab.classList.remove("settle"); void fab.offsetWidth; fab.classList.add("settle");
    setTimeout(function () { if (fab) fab.classList.remove("settle"); }, 620);
  }

  /* the chat itself lives in ask-app.js. It is fetched the first time the circle is
     tapped, never before: a student who is not an admin never downloads it. */
  var LOADING = null, LOADED = false;
  function loadOne(src, css) {
    return new Promise(function (res, rej) {
      var el = document.createElement(css ? "link" : "script");
      if (css) { el.rel = "stylesheet"; el.href = src; el.onload = function () { res(true); }; el.onerror = function () { res(true); }; }
      else { el.src = src; el.onload = function () { res(true); }; el.onerror = function () { rej(new Error(src)); }; }
      document.head.appendChild(el);
    });
  }
  function loadAsk() {
    if (LOADED) return Promise.resolve(true);
    if (LOADING) return LOADING;
    window.JACK_HOST = true;
    window.JACK_VER = VER;
    var v = "?v=" + VER;
    LOADING = loadOne("ask-app.css" + v, true)
      .then(function () { return loadOne("jack-bot.css" + v, true); })
      .then(function () { return loadOne("ask-config.js" + v); })
      .then(function () { return loadOne("jack-states.js" + v); })
      .then(function () { return loadOne("ask-glossary.js" + v); })
      .then(function () { return loadOne("ask-app.js" + v); })
      .then(function () { LOADED = true; return true; }, function (e) { LOADING = null; throw e; });
    return LOADING;
  }
  function notReady() {
    if (sheet) { sheet.hidden = false; return; }
    sheet = document.createElement("div");
    sheet.id = "jk-sheet";
    sheet.setAttribute("dir", "rtl");
    sheet.innerHTML = '<h3>جاك</h3>' +
      '<p>مش قادر أفتح الشات دلوقتي. جرّب تاني بعد شوية.</p>' +
      '<p class="en">I could not open the chat just now. Try again in a moment.</p>' +
      '<button type="button">تمام</button>';
    sheet.querySelector("button").addEventListener("click", closeSheet);
    document.body.appendChild(sheet);
  }
  function openSheet() {
    if (!enabled()) return;
    warm(false);
    if (window.ATLASK && window.ATLASK.open) { window.ATLASK.open(); return; }
    loadAsk().then(function () {
      if (window.ATLASK && window.ATLASK.open) window.ATLASK.open();
      else notReady();
    }, function () { notReady(); });
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.classList.add("out");
    setTimeout(function () { if (sheet) { sheet.classList.remove("out"); sheet.hidden = true; } }, 200);
  }

  function mount() {
    if (fab) return;
    css();
    fab = document.createElement("button");
    fab.id = "jk-fab"; fab.type = "button";
    fab.setAttribute("aria-label", "Jack");
    var im = document.createElement("img");
    im.src = FACE[0]; im.alt = ""; im.className = "jk-face";
    fab.appendChild(im);
    document.body.appendChild(fab);
    place();
    startCycle();
    /* the motion layer is small and it is what makes the circle feel alive, so it comes in
       with the circle rather than with the chat */
    loadOne("jack-motion.js?v=" + VER).then(function () {
      try { if (window.JACK_MOTION) window.JACK_MOTION.set("idle"); } catch (e) {}
    }, function () {});
    warm(true);
    var down = false, sx = 0, sy = 0, ox = 0, oy = 0, px = 0, py = 0, tPrev = 0, moved = 0, peak = 0, tapped = false;
    fab.addEventListener("pointerdown", function (e) {
      down = true; tapped = true; moved = 0; peak = 0;
      sx = e.clientX; sy = e.clientY; px = e.clientX; py = e.clientY; tPrev = Date.now();
      var r = fab.getBoundingClientRect(); ox = r.left; oy = r.top;
      try { fab.setPointerCapture(e.pointerId); } catch (_) {}
    });
    fab.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      var step = Math.sqrt((e.clientX - px) * (e.clientX - px) + (e.clientY - py) * (e.clientY - py));
      var dt = Math.max(1, Date.now() - tPrev);
      peak = Math.max(peak, step / dt * 1000);
      px = e.clientX; py = e.clientY; tPrev = Date.now();
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (moved > 4) {
        tapped = false; fab.classList.add("jk-drag"); setXY(ox + dx, oy + dy);
        try { if (window.JACK_MOTION) window.JACK_MOTION.set("drag"); } catch (e) {}
      }
    });
    function up() {
      if (!down) return;
      down = false; fab.classList.remove("jk-drag");
      if (moved > 4) {
        save();
        try { if (window.JACK_MOTION) window.JACK_MOTION.set("idle"); } catch (e) {}
        if (peak > 1100) dizzy(peak > 2200 ? 2 : 1); else settle();
      }
    }
    fab.addEventListener("pointerup", up);
    fab.addEventListener("pointercancel", up);
    fab.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (moved > 4) { moved = 0; return; }
      if (sheet && !sheet.hidden) closeSheet(); else openSheet();
    });
    window.addEventListener("resize", function () { var s = load(); if (s) setXY(s.x, s.y); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  }

  function paint() {
    var want = show();
    if (!want && sheet && !sheet.hidden) closeSheet();
    if (!fab) { if (want) mount(); return; }
    if (want && hidden) { hidden = false; fab.hidden = false; }
    else if (!want && !hidden) { hidden = true; fab.hidden = true; }
  }
  /* a question answered right: the site's own marker is the signal (.atl-o.ok on the option
     they picked). He celebrates where they are looking - on the option itself - not from a
     corner, and only once per question. */
  var firstWatch = true;
  function watchAnswers() {
    try {
      if (!isAdmin()) return;
      var ok = document.querySelector(".atl-o.ok");
      if (!ok || ok.getAttribute("data-jk")) return;
      ok.setAttribute("data-jk", "1");
      if (firstWatch) return;
      if (window.JACK_MOTION) window.JACK_MOTION.cheer("صح يا دكتور", ok);
    } catch (e) {}
  }
  function check() {
    paint();
    watchAnswers();
    if (firstWatch) {
      firstWatch = false;
      try {
        var pre = document.querySelectorAll(".atl-o.ok");
        for (var i = 0; i < pre.length; i++) pre[i].setAttribute("data-jk", "1");
      } catch (e) {}
    }
  }

  try {
    var mo = new MutationObserver(function () { check(); });
    mo.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  window.addEventListener("popstate", check);
  var n = 0, iv = setInterval(function () { check(); if (++n > 40 && fab) clearInterval(iv); }, 500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check); else check();
  window.JackSite = { check: check, open: openSheet, close: closeSheet, diag: function () { return { seen: DIAG.seen, lastStatus: DIAG.lastStatus, lastKeys: DIAG.lastKeys, admin: ADMIN, isAdmin: isAdmin(), show: show() }; } };
})();
