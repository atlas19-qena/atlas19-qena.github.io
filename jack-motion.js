/* Jack — the motion layer.
 *
 * One state at a time, drawn as light and movement around him rather than a second drawing:
 * a gold orbit while he thinks, a scanning line over the page, a voice wave while he answers,
 * confetti and a green ring when he is right, a red shake when he is wrong, a magnifier sweep
 * and question marks when the books do not have it, a squash and a dizzy trail while he is
 * dragged, slow breathing and drifting z's when he is being ignored, and a burst when the
 * student gets a question right on the site.
 *
 * The poses he drew stay the face; this is everything around the face. Transform and opacity
 * only, no layout work per frame, and nothing at all under prefers-reduced-motion.
 *
 * window.JACK_MOTION.set("think" | "answer" | "correct" | "wrong" | "notfound" | "drag" |
 *                        "ignored" | "idle" | "celebrate")
 * window.JACK_MOTION.cheer("صح يا دكتور")   one burst, then back to where it was
 */
(function () {
  "use strict";
  if (window.JACK_MOTION) return;
  var REDUCED = false;
  try { REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  var CSS = [
    "#jk-mx{position:fixed;z-index:16;pointer-events:none;opacity:0;transition:opacity .18s linear;transform:translate(-50%,-50%);will-change:transform}",
    "#jk-mx.on{opacity:1}",
    "#jk-mx .mx{position:absolute;left:50%;top:50%;opacity:0}",
    /* gold ring: the base of every state, it breathes */
    "#jk-mx .mx-ring{width:100%;height:100%;margin:-50% 0 0 -50%;border-radius:50%;border:2px solid rgba(201,164,106,.75);box-shadow:0 0 22px rgba(201,164,106,.28)}",
    "#jk-mx[data-state='idle'] .mx-ring{opacity:.55;animation:mxBreathe 3.6s ease-in-out infinite}",
    "#jk-mx[data-state='think'] .mx-ring{opacity:.8;animation:mxBreathe 1.4s ease-in-out infinite}",
    "#jk-mx[data-state='answer'] .mx-ring{opacity:.7;animation:mxBreathe 2s ease-in-out infinite}",
    /* thinking: three gold beads orbiting, and a scan line reading the page */
    "#jk-mx .mx-orbit{width:100%;height:100%;margin:-50% 0 0 -50%;animation:mxSpin 2.6s linear infinite}",
    "#jk-mx .mx-orbit i{position:absolute;left:50%;top:-3px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#c9a46a;box-shadow:0 0 8px rgba(201,164,106,.9)}",
    "#jk-mx .mx-orbit i:nth-child(2){top:auto;bottom:14%;left:12%}",
    "#jk-mx .mx-orbit i:nth-child(3){top:auto;bottom:14%;left:88%}",
    "#jk-mx[data-state='think'] .mx-orbit{opacity:1}",
    "#jk-mx .mx-scan{left:8%;right:8%;height:2px;top:0;margin:0;background:linear-gradient(90deg,transparent,rgba(201,164,106,.95),transparent);border-radius:2px}",
    "#jk-mx[data-state='think'] .mx-scan{opacity:1;animation:mxScan 1.5s ease-in-out infinite}",
    /* answering: a voice wave that follows the words arriving */
    "#jk-mx .mx-wave{left:50%;bottom:-6px;top:auto;display:flex;gap:3px;align-items:flex-end;height:22px;margin:0 0 0 -34px;width:68px}",
    "#jk-mx .mx-wave i{flex:1;background:#c9a46a;border-radius:2px;height:6px;transform-origin:50% 100%;transform:scaleY(calc(.35 + var(--amp,.2) * 1.6))}",
    "#jk-mx[data-state='answer'] .mx-wave{opacity:1}",
    "#jk-mx[data-state='answer'] .mx-wave i:nth-child(1){animation:mxW .62s ease-in-out infinite}",
    "#jk-mx[data-state='answer'] .mx-wave i:nth-child(2){animation:mxW .5s ease-in-out infinite .06s}",
    "#jk-mx[data-state='answer'] .mx-wave i:nth-child(3){animation:mxW .44s ease-in-out infinite .12s}",
    "#jk-mx[data-state='answer'] .mx-wave i:nth-child(4){animation:mxW .54s ease-in-out infinite .04s}",
    "#jk-mx[data-state='answer'] .mx-wave i:nth-child(5){animation:mxW .68s ease-in-out infinite .1s}",
    /* right: confetti and a green ring; wrong: a red ring and a shake */
    "#jk-mx .mx-conf{width:100%;height:100%;margin:-50% 0 0 -50%}",
    "#jk-mx .mx-conf i{position:absolute;left:50%;top:50%;width:5px;height:9px;border-radius:1px;background:#c9a46a;transform:rotate(var(--a)) translateY(0);opacity:0}",
    "#jk-mx .mx-conf i:nth-child(3n){background:#2e9d5b}#jk-mx .mx-conf i:nth-child(4n){background:#2f7df6}",
    "#jk-mx[data-state='correct'] .mx-conf i,#jk-mx[data-state='celebrate'] .mx-conf i{animation:mxBurst .95s cubic-bezier(.2,.7,.3,1) both}",
    "#jk-mx[data-state='correct'] .mx-conf i:nth-child(2n){animation-delay:.05s}",
    "#jk-mx[data-state='correct'] .mx-conf i:nth-child(3n){animation-delay:.11s}",
    "#jk-mx[data-state='celebrate'] .mx-conf i{animation-duration:1.15s}",
    "#jk-mx .mx-good{width:100%;height:100%;margin:-50% 0 0 -50%;border-radius:50%;border:2px solid rgba(46,157,91,.85);box-shadow:0 0 26px rgba(46,157,91,.4)}",
    "#jk-mx[data-state='correct'] .mx-good,#jk-mx[data-state='celebrate'] .mx-good{opacity:1;animation:mxRipple .9s ease-out 2}",
    "#jk-mx .mx-bad{width:100%;height:100%;margin:-50% 0 0 -50%;border-radius:50%;border:2px solid rgba(217,114,44,.8);box-shadow:0 0 24px rgba(217,114,44,.35)}",
    "#jk-mx[data-state='wrong'] .mx-bad{opacity:1;animation:mxRipple .7s ease-out 2}",
    "#jk-mx .mx-x{color:#d9722c;font:700 20px/1 system-ui,sans-serif;margin:-10px 0 0 -6px}",
    "#jk-mx[data-state='wrong'] .mx-x{opacity:1;animation:mxX .8s ease-out both}",
    /* not found: a magnifier sweeping the shelf, and question marks rising */
    "#jk-mx .mx-mag{width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid rgba(201,164,106,.9);border-radius:50%}",
    "#jk-mx .mx-mag:after{content:'';position:absolute;right:-7px;bottom:-7px;width:10px;height:2px;background:rgba(201,164,106,.9);transform:rotate(45deg);border-radius:2px}",
    "#jk-mx[data-state='notfound'] .mx-mag{opacity:1;animation:mxMag 2.2s ease-in-out infinite}",
    "#jk-mx .mx-q{color:#c9a46a;font:700 16px/1 system-ui,sans-serif;margin:-8px 0 0 0}",
    "#jk-mx[data-state='notfound'] .mx-q{opacity:1;animation:mxQ 2.4s ease-in-out infinite}",
    "#jk-mx .mx-q + .mx-q{animation-delay:.7s;margin-left:22px}",
    /* dragged: a trail that lags behind the circle */
    "#jk-mx .mx-trail{width:100%;height:100%;margin:-50% 0 0 -50%;border-radius:50%;border:2px dashed rgba(201,164,106,.55)}",
    "#jk-mx[data-state='drag'] .mx-trail{opacity:.9;animation:mxTrail .8s ease-out infinite}",
    /* ignored: slow breathing and z's */
    "#jk-mx .mx-z{color:#8aa0c0;font:700 14px/1 system-ui,sans-serif;margin:-6px 0 0 26px}",
    "#jk-mx[data-state='ignored'] .mx-z{opacity:1;animation:mxZ 3.2s ease-in-out infinite}",
    "#jk-mx[data-state='ignored'] .mx-z + .mx-z{animation-delay:1.1s;margin-left:34px}",
    "#jk-mx[data-state='ignored'] .mx-ring{opacity:.45;animation:mxBreathe 4.4s ease-in-out infinite}",
    /* listening: a pulse per keystroke */
    "#jk-mx .mx-listen{width:100%;height:100%;margin:-50% 0 0 -50%;border-radius:50%;border:2px solid rgba(47,125,246,.7)}",
    "#jk-mx[data-state='listen'] .mx-listen{opacity:1;animation:mxRipple .55s ease-out 1}",
    "#jk-mx .mx-say{position:absolute;left:50%;top:100%;margin:6px 0 0 0;transform:translateX(-50%);white-space:nowrap;",
    "background:#fff;color:#12305c;border:1px solid #dbe6f7;border-radius:12px;padding:5px 10px;font:600 12px/1.35 system-ui,sans-serif;",
    "box-shadow:0 8px 22px rgba(4,10,22,.22);opacity:0}",
    "#jk-mx[data-state='celebrate'] .mx-say{opacity:1;animation:mxSay .35s cubic-bezier(.2,1.2,.4,1) both}",
    "@keyframes mxBreathe{0%,100%{transform:scale(1);opacity:.5}50%{transform:scale(1.06);opacity:.95}}",
    "@keyframes mxSpin{to{transform:rotate(360deg)}}",
    "@keyframes mxScan{0%,100%{transform:translateY(6%) scaleX(.4);opacity:.3}50%{transform:translateY(94%) scaleX(1);opacity:1}}",
    "@keyframes mxW{0%,100%{height:6px}50%{height:18px}}",
    "@keyframes mxBurst{0%{opacity:0;transform:rotate(var(--a)) translateY(-6px) scale(.6)}18%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--d) * -1)) scale(.9)}}",
    "@keyframes mxRipple{0%{transform:scale(.9);opacity:.95}100%{transform:scale(1.5);opacity:0}}",
    "@keyframes mxX{0%{opacity:0;transform:scale(.4)}25%{opacity:1;transform:scale(1.15)}70%{opacity:1}100%{opacity:0;transform:scale(1)}}",
    "@keyframes mxMag{0%,100%{transform:translate(-24px,10px)}50%{transform:translate(24px,-8px)}}",
    "@keyframes mxQ{0%{opacity:0;transform:translateY(4px) scale(.8)}30%{opacity:1}100%{opacity:0;transform:translateY(-22px) scale(1.05)}}",
    "@keyframes mxTrail{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.35);opacity:0}}",
    "@keyframes mxZ{0%{opacity:0;transform:translate(0,6px)}25%{opacity:.9}100%{opacity:0;transform:translate(10px,-18px)}}",
    "@keyframes mxSay{from{opacity:0;transform:translate(-50%,6px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}",
    "@media (prefers-reduced-motion:reduce){#jk-mx,#jk-mx *{animation:none !important;transition:none !important}#jk-mx{opacity:0 !important}}"
  ].join("");

  var layer = null, state = "idle", anchorEl = null, raf = 0, frame = 0, amp = 0, lastLen = 0, quietSince = 0, hold = null, say = null;

  function css() {
    if (document.getElementById("jk-mx-css")) return;
    var s = document.createElement("style");
    s.id = "jk-mx-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build() {
    if (layer) return layer;
    css();
    layer = document.createElement("div");
    layer.id = "jk-mx";
    layer.setAttribute("aria-hidden", "true");
    layer.setAttribute("data-state", "idle");
    var conf = "";
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * 360 + (i % 3) * 7;
      var d = 30 + (i % 4) * 9;
      conf += '<i style="--a:' + a + 'deg;--d:' + d + 'px"></i>';
    }
    layer.innerHTML =
      '<span class="mx mx-ring"></span>' +
      '<span class="mx mx-trail"></span>' +
      '<span class="mx mx-listen"></span>' +
      '<span class="mx mx-good"></span>' +
      '<span class="mx mx-bad"></span>' +
      '<span class="mx mx-orbit"><i></i><i></i><i></i></span>' +
      '<span class="mx mx-scan"></span>' +
      '<span class="mx mx-wave"><i></i><i></i><i></i><i></i><i></i></span>' +
      '<span class="mx mx-conf">' + conf + '</span>' +
      '<span class="mx mx-mag"></span>' +
      '<span class="mx mx-x">✕</span>' +
      '<span class="mx mx-q">؟</span><span class="mx mx-q">؟</span>' +
      '<span class="mx mx-z">z</span><span class="mx mx-z">z</span>' +
      '<span class="mx mx-say"></span>';
    document.body.appendChild(layer);
    say = layer.querySelector(".mx-say");
    return layer;
  }

  function vis(el) {
    try { var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; } catch (e) { return false; }
  }

  /* something on screen is not the same as something you can see: the panel header can sit
     under the site's own top bar, and drawing a ring around a hidden avatar is drawing
     nothing. So an anchor only counts when the point at its centre belongs to it. */
  function covered(el) {
    try {
      var r = el.getBoundingClientRect();
      var t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!t) return true;
      return !(t === el || el.contains(t) || t.contains(el));
    } catch (e) { return false; }
  }
  /* he lives in three places: the header avatar, the face beside the answer that is landing,
     and the circle while the chat is closed. The layer follows whichever one is really seen. */
  function pick() {
    var av = document.querySelector("#atl-ask:not([hidden]) .jk-head .jk-av");
    if (av && vis(av) && !covered(av)) return av;
    var rows = document.querySelectorAll("#atl-ask:not([hidden]) #jkOut .jk-row.bot .jk-face");
    for (var i = rows.length - 1; i >= 0; i--) {
      if (vis(rows[i]) && !covered(rows[i])) return rows[i];
    }
    var intro = document.querySelector("#atl-ask:not([hidden]) .jk-body .jk-row.bot .jk-face");
    if (intro && vis(intro) && !covered(intro)) return intro;
    var fab = document.getElementById("jk-fab");
    if (fab && !fab.hidden && vis(fab) && !covered(fab)) return fab;
    return null;
  }

  function place() {
    if (!layer) return;
    var a = anchorEl;
    if (!a || !a.parentNode || !vis(a)) { a = pick(); anchorEl = a; }
    if (!a) { layer.classList.remove("on"); return; }
    var r = a.getBoundingClientRect();
    var pad = Math.max(16, Math.round(r.width * 0.62));
    layer.style.left = Math.round(r.left + r.width / 2) + "px";
    layer.style.top = Math.round(r.top + r.height / 2) + "px";
    layer.style.width = Math.round(r.width + pad * 2) + "px";
    layer.style.height = Math.round(r.height + pad * 2) + "px";
    layer.classList.add("on");
  }

  function tick() {
    raf = 0;
    frame++;
    if (frame % 6 === 0) place();
    /* the voice wave follows the words actually arriving in the answer, not a timer */
    if (state === "answer") {
      var out = document.getElementById("jkOut");
      var n = out ? (out.textContent || "").length : 0;
      var d = n - lastLen;
      lastLen = n;
      amp = Math.min(1, Math.max(0.15, amp * 0.82 + (d > 0 ? 0.5 : 0)));
      if (layer) layer.style.setProperty("--amp", amp.toFixed(2));
    }
    /* ignored: no typing, no pointer, no answer for a while, and he starts drifting off */
    if ((state === "idle" || state === "think") && Date.now() - quietSince > 26000 && panelOpen()) set("ignored");
    if (rafNeeded()) raf = requestAnimationFrame(tick);
  }
  function rafNeeded() { return state === "answer" || state === "think" || state === "drag" || state === "celebrate"; }

  function panelOpen() {
    var p = document.getElementById("atl-ask");
    return !!(p && !p.hidden);
  }

  function set(name) {
    if (!name) return;
    if (name === "answer" && state !== "answer") lastLen = 0;
    state = name;
    var L = build();
    L.setAttribute("data-state", name);
    place();
    if (!raf && rafNeeded()) raf = requestAnimationFrame(tick);
    if (hold) { clearTimeout(hold); hold = null; }
    return state;
  }

  /* one burst and back: used for a correct answer and for the student getting one right */
  function cheer(text, at) {
    var was = state === "celebrate" ? "idle" : state;
    var pinned = null;
    if (at && at.getBoundingClientRect) { pinned = at; anchorEl = at; }
    set("celebrate");
    if (say && text) { say.textContent = text; }
    if (hold) clearTimeout(hold);
    hold = setTimeout(function () {
      hold = null;
      if (pinned) { anchorEl = null; place(); }
      set(was || "idle");
    }, 1900);
  }

  function touched() { quietSince = Date.now(); }

  try {
    document.addEventListener("pointermove", touched, { passive: true });
    document.addEventListener("keydown", function (e) {
      touched();
      var t = e.target;
      if (t && t.id === "jkQ") {
        set("listen");
        clearTimeout(set._lt);
        set._lt = setTimeout(function () { if (state === "listen") set("idle"); }, 900);
      }
    }, true);
    document.addEventListener("click", touched, true);
    window.addEventListener("resize", function () { anchorEl = null; place(); });
    window.addEventListener("scroll", function () { anchorEl = null; place(); }, true);
  } catch (e) {}

  quietSince = Date.now();
  window.JACK_MOTION = {
    set: set,
    cheer: cheer,
    state: function () { return state; },
    anchor: function () { anchorEl = null; place(); },
    hide: function () { if (layer) layer.classList.remove("on"); }
  };
})();
