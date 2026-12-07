/* اسألني — in-app screen. Retrieval over the uploaded book text + Gemini, source-only answers. */
(function () {
  "use strict";
  var CFG = window.ATLAS_ASK || {};
  var MAXC = CFG.maxChunks || 6, MINSCORE = (CFG.minScore == null ? 0.9 : CFG.minScore);

  var INDEX = null, LOADED = {}, BOOKFAIL = {}, current = "all", busy = false, PENDING = null;
  /* bump when the books change: the browser keeps a cached index otherwise */
  var INDEXVER = "2026-12-07h";
  var root = null, elChips, elQ, elSend, elOut, elMeta;

  /* ---------- text normalisation ---------- */
  var TASHKEEL = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(s) {
    return (s || "")
      .replace(TASHKEEL, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  var STOP = {};
  ("من في على عن الى إلى الي ان أن إن كان كانت هو هي هم ما لا لم لن قد كل بعض مع هذا هذه ذلك التي الذي اللي فيه فيها منه منها بين او أو ثم حتى لو كما لكن بس غير جدا كده كدا يعني ازاي إزاي ايه إيه ليه ليش متى اين أين هل ولا ويا يا اي أي عند لدي لدى لها له به بها").split(/\s+/).forEach(function (w) { STOP[w] = 1; });
  ("the a an of in on at to for from with and or is are was were be been being that this these those it its as by not no yes how what why when where which who whom do does did can could should would may might").split(/\s+/).forEach(function (w) { STOP[w] = 1; });

  /* an Arabic word is looked up in the glossary and its English terms are searched instead.
     The leading "ال" is dropped before the lookup, since Arabic glues the article on. */
  function gloss(w) {
    var g = window.ATLAS_GLOSSARY;
    if (!g) return null;
    if (g[w]) return g[w];
    if (w.length > 3 && w.indexOf("\u0627\u0644") === 0 && g[w.slice(2)]) return g[w.slice(2)];
    return null;
  }
  function terms(q) {
    var raw = norm(q).split(" "), seen = {}, out = [];
    raw.forEach(function (w) {
      if (w.length < 2 || STOP[w]) return;
      var g = gloss(w);
      var list = g ? g.split(" ").filter(function (x) { return x.length > 1 && !STOP[x]; }) : [w];
      list.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    });
    return out;
  }

  /* ---------- books ---------- */
  /* The books are his and they do not change between visits, so they are kept on the device
     the first time and read from there after that. Keyed by the book version, so a new build
     replaces them; a missing, broken or blocked cache just means a normal download, and
     nothing here is ever allowed to hold up a question. */
  var DB = null, DBN = "atlas-jack-books", ST = "files";
  function idb() {
    return new Promise(function (res, rej) {
      if (DB) return res(DB);
      if (!window.indexedDB) return rej(new Error("no-idb"));
      var r;
      try { r = indexedDB.open(DBN, 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains(ST)) d.createObjectStore(ST); };
      r.onsuccess = function () { DB = r.result; res(DB); };
      r.onerror = function () { rej(r.error || new Error("idb")); };
      r.onblocked = function () { rej(new Error("idb-blocked")); };
    });
  }
  function idbGet(k) {
    return idb().then(function (d) {
      return new Promise(function (res) {
        var t;
        try { t = d.transaction(ST, "readonly").objectStore(ST).get(k); } catch (e) { return res(null); }
        t.onsuccess = function () { res(t.result || null); };
        t.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function idbPut(k, v) {
    return idb().then(function (d) {
      return new Promise(function (res) {
        var t;
        try { t = d.transaction(ST, "readwrite"); t.objectStore(ST).put(v, k); } catch (e) { return res(false); }
        t.oncomplete = function () { res(true); };
        t.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }
  /* a new book version leaves the old copies behind, so they are dropped once the new index
     is in hand: the device keeps one version of the books, never a pile of them */
  function idbPrune() {
    return idb().then(function (d) {
      return new Promise(function (res) {
        var keep = "v" + INDEXVER + "/", t;
        try { t = d.transaction(ST, "readwrite"); } catch (e) { return res(0); }
        var st = t.objectStore(ST), cur = st.openCursor(), n = 0;
        cur.onsuccess = function () {
          var c = cur.result;
          if (!c) return;
          if (String(c.key).indexOf(keep) !== 0) { c.delete(); n++; }
          c.continue();
        };
        t.oncomplete = function () { res(n); };
        t.onerror = function () { res(0); };
      });
    }).catch(function () { return 0; });
  }
  function cacheKey(url) { return "v" + INDEXVER + "/" + String(url).split("?")[0]; }
  function loadJSON(url) {
    var key = cacheKey(url);
    var net = function () {
      return fetchT(url, 12000).then(function (r) { return r.json(); });
    };
    return idbGet(key).then(function (hit) {
      if (hit) return hit;
      return net().then(function (d) { idbPut(key, d); return d; });
    }).catch(function () { return net(); });
  }
  /* a book that never arrives must not hold the whole answer: every fetch has a clock on it
     and one retry, and a book that still fails simply sits this answer out */
  function fetchT(url, ms) {
    return new Promise(function (res, rej) {
      var to = setTimeout(function () { rej(new Error("timeout")); }, ms || 9000);
      fetch(url, { cache: "force-cache" }).then(function (r) {
        clearTimeout(to);
        if (!r.ok) { rej(new Error("HTTP " + r.status)); return; }
        res(r);
      }, function (e) { clearTimeout(to); rej(e); });
    });
  }
  function bookChunks(id) {
    if (LOADED[id]) return Promise.resolve(LOADED[id]);
    var meta = (INDEX.subjects || []).filter(function (s) { return s.id === id; })[0];
    if (!meta) return Promise.resolve([]);
    var attempt = function (left) {
      return fetchT(meta.file, 9000)
        .then(function (r) { return r.json(); })
        .then(function (d) { LOADED[id] = d.chunks || []; return LOADED[id]; })
        .catch(function (e) {
          if (left > 0) return attempt(left - 1);
          BOOKFAIL[id] = 1;
          try { console.warn("[jack] book skipped", id, e && e.message); } catch (x) {}
          return [];
        });
    };
    return attempt(1);
  }
  /* the books arrive on the device one after another while he is reading the answer, so the
     next question needs no download either. Nothing waits on this. */
  var WARMING = false;
  function warmBooks() {
    if (WARMING || !INDEX) return;
    WARMING = true;
    var ids = (INDEX.subjects || []).map(function (s) { return s.id; });
    var i = 0;
    var step = function () {
      if (i >= ids.length) { WARMING = false; return; }
      var id = ids[i++];
      if (LOADED[id]) { setTimeout(step, 60); return; }
      bookChunks(id).then(function () { setTimeout(step, 120); }, function () { setTimeout(step, 400); });
    };
    setTimeout(step, 1200);
  }
  function activeBooks() {
    /* the chip is a preference, not a filter: every book is searched and the chosen subject
       ranks higher, so a question that lives in another book still gets answered - and named */
    return (INDEX.subjects || []).map(function (s) { return s.id; });
  }
  function bookName(id) {
    var m = (INDEX.subjects || []).filter(function (s) { return s.id === id; })[0];
    return m ? (m.name || m.book || id) : id;
  }

  /* ---------- retrieval (bm25-lite) ---------- */
  function retrieve(q) {
    var allTerms = terms(q);
    if (!allTerms.length) return Promise.resolve({ hits: [], total: 0 });
    var nq = norm(q);
    return Promise.all(activeBooks().map(function (id) {
      return bookChunks(id).then(function (ch) { return ch.map(function (c) { return { id: id, p: c.p, t: c.t }; }); });
    })).then(function (groups) {
      var all = []; groups.forEach(function (g) { all = all.concat(g); });
      if (!all.length) return { hits: [], total: 0, net: Object.keys(BOOKFAIL).length > 0 };
      var N = all.length, avg = 0;
      var docs = all.map(function (c) {
        var txt = norm(c.t), words = txt.split(" "), tf = {}, len = words.length;
        words.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
        avg += len;
        var bad = 0;
        words.forEach(function (w) { if (w.length <= 2 || !/[aeiou]/.test(w)) bad++; });
        return { c: c, tf: tf, len: len, txt: txt, bad: len ? bad / len : 1 };
      });
      avg = avg / N;
      /* when the student names a subject, that book wins ties */
      var boost = {};
      (INDEX.subjects || []).forEach(function (sub) {
        var nm = norm(sub.name || ""), bk = norm(sub.book || "");
        if ((nm && nq.indexOf(nm) >= 0) || (bk && nq.indexOf(bk) >= 0)) boost[sub.id] = 1.7;
      });
      if (current !== "all") boost[current] = Math.max(boost[current] || 0, 1.35);
      var RARE = Math.max(2, N * 0.12);
      var FRAME = {};
      ("symptoms symptom signs treatment therapy causes cause diagnosis complications transmission prevention types stages meaning difference explain definition mechanism clinical features management drugs dose effect picture manifestations").split(" ").forEach(function (w) { FRAME[w] = 1; });
      /* the English words the student actually typed: if one of those is missing from every
         chunk, the topic is not in the books and no reshuffling should answer it */
      var TYPED = norm(q).split(" ").filter(function (w) { return /^[a-z]{5,}$/.test(w) && !FRAME[w]; });
      /* the eight books on the picker are the source of truth; a hidden book is only
         consulted when the visible ones cannot answer, and then it still cites its page */
      var HID = {};
      (INDEX.subjects || []).forEach(function (sub) { if (sub.hidden) HID[sub.id] = 1; });
      docs.forEach(function (d) { if (HID[d.c.id]) d.hid = 1; });
      function score(qs, visibleOnly, W) {
        var pool = visibleOnly ? docs.filter(function (d) { return !d.hid; }) : docs;
        if (!pool.length) return { hits: [], top: 0, weak: true, bad: 1, df: {}, present: [] };
        var df = {};
        qs.forEach(function (w) { df[w] = 0; });
        pool.forEach(function (d) { qs.forEach(function (w) { if (d.tf[w]) df[w]++; }); });
        /* OCR splits or drops letters, so a long term also matches any word starting with
           its first four letters ("schistosoma" finds "schistosomiasis") */
        function tfOf(d, w) {
          var f = d.tf[w];
          if (f) return f;
          /* the books are scanned: plurals, "ulcers"/"ulcer", and OCR letters that differ in
             one place must not hide a term the page clearly carries */
          var alts = [w + "s", w + "es"];
          if (w.slice(-1) === "s") alts.push(w.slice(0, -1));
          if (/es$/.test(w)) alts.push(w.slice(0, -2));
          for (var a = 0; a < alts.length; a++) { if (d.tf[alts[a]]) return d.tf[alts[a]]; }
          if (w.length < 6) return 0;
          var pre = w.slice(0, 4);
          for (var k in d.tf) { if (k.indexOf(pre) === 0) return d.tf[k]; }
          return 0;
        }
        var rarest = null, bestIdf = -1;
        qs.forEach(function (w) {
          if (!df[w]) return;
          var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
          if (idf > bestIdf) { bestIdf = idf; rarest = w; }
        });
        var present = qs.filter(function (w) { return df[w] > 0; });
        /* the frame of the question ("symptoms", "treatment") is what the student asked about
           the topic, not the topic itself: those words are everywhere, so they rank lower and
           a passage that only matches them cannot win */
        var topic = present.filter(function (w) { return !FRAME[w] && w.length >= 4; });
        pool.forEach(function (d) {
          var s = 0;
          if (rarest && !tfOf(d, rarest)) { d.score = 0; return; }
          if (topic.length && !topic.some(function (w) { return tfOf(d, w) > 0; })) { d.score = 0; return; }
          qs.forEach(function (w) {
            var f = tfOf(d, w); if (!f) return;
            var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
            s += idf * idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.len / avg)) * (FRAME[w] ? 0.3 : 1) * (W && W[w] ? W[w] : 1);
          });
          /* a passage that covers more of what the question is actually about wins: the
             duodenal ulcer page carries both "ulcer" and "duodenal", the page that merely
             says "ulcer" once does not */
          var tm = topic.filter(function (w) { return tfOf(d, w) > 0; }).length;
          if (tm > 1) s *= 1 + 0.7 * (tm - 1);
          /* the topic is the words sitting together: "duodenal ulcer" in one sentence is the
             ulcer chapter, while "duodenum" on its own is a page about absorption */
          if (tm > 1) {
            var ws = d.txt.split(" "), at = {};
            ws.forEach(function (w, ix) { topic.forEach(function (q) { if ((q.length >= 6 ? w.indexOf(q.slice(0, 4)) === 0 : w === q) && at[q] == null) at[q] = ix; }); });
            var near = 999, keys = Object.keys(at);
            for (var a = 0; a < keys.length; a++) for (var b = a + 1; b < keys.length; b++) {
              var dd = Math.abs(at[keys[a]] - at[keys[b]]);
              if (dd < near) near = dd;
            }
            if (near <= 12) s *= 1.9;
          }
          if (nq.length > 8 && d.txt.indexOf(nq) >= 0) s += 6;
          /* a passage whose heading names the topic ("Digestion of carbohydrates") beats one
             that merely mentions the word somewhere in the body */
          var head = " " + d.txt.slice(0, 90) + " ";
          qs.forEach(function (w) { if (w.length >= 5 && head.indexOf(" " + w + " ") >= 0) s *= 1.4; });
          s *= Math.max(0.45, 1 - d.bad * 1.0);   /* OCR-garbled chunks rank lower, but a garbled page that names the topic still beats a clean page that does not */
          if (boost[d.c.id]) s *= boost[d.c.id];
          d.score = s;
        });
        pool.sort(function (a, b) { return b.score - a.score; });
        /* when the winner is a badly scanned page, a clean passage close behind it is the
           better answer: it can be quoted, and the reader can actually use it */
        if (pool[0] && pool[0].bad > 0.4) {
          for (var ci = 1; ci < Math.min(pool.length, 9); ci++) {
            if (pool[ci].bad <= 0.4 && pool[ci].score >= pool[0].score * 0.35) {
              var d0 = pool.splice(ci, 1)[0];
              pool.unshift(d0);
              break;
            }
          }
        }
        var top = pool[0] ? pool[0].score : 0;
        var keep = pool.filter(function (d) { return d.score >= Math.max(0.6, top * 0.35); }).slice(0, MAXC);
        /* the answer sits in a chapter, not on a single page: the page either side of a strong
           hit comes along, so the model reads the whole passage instead of one fragment */
        var have = {};
        keep.forEach(function (d) { have[d.c.id + ":" + d.c.p] = 1; });
        var near = [];
        keep.slice(0, 2).forEach(function (d) {
          pool.forEach(function (o) {
            if (o.c.id !== d.c.id || Math.abs(o.c.p - d.c.p) > 1) return;
            if (have[o.c.id + ":" + o.c.p] || o.bad > 0.75) return;
            have[o.c.id + ":" + o.c.p] = 1; near.push(o);
          });
        });
        keep = keep.concat(near).slice(0, MAXC + 2);
        var cov = 0;
        if (keep[0] && present.length) {
          var m = 0; present.forEach(function (w) { if (tfOf(keep[0], w)) m++; });
          cov = m / present.length;
        }
        /* the question has to carry at least one specific term the books actually use.
           A word that only appears in thousands of chunks ("multiple") is not a hint,
           and a question made only of such words stays not-in-the-books. */
        var specific = present.some(function (w) { return w.length >= 5 && df[w] <= RARE; });
        var blocking = TYPED.filter(function (w) { return !df[w]; });
        /* one rare term the books do use, sitting in the winning passage, is enough to answer:
           "what are the symptoms of intestinal schistosomiasis" is the schistosomiasis page
           even though that page says it in different words than the question did */
        var rareHit = !!(rarest && keep[0] && tfOf(keep[0], rarest) > 0 && df[rarest] <= RARE);
        var weak = !specific || blocking.length > 0 || (present.length >= 2 && cov < 0.5 && !rareHit);
        return { hits: keep, top: top, weak: weak, bad: keep[0] ? keep[0].bad : 1, df: df, present: present };
      }
      function pack(r) { return { hits: r.hits, total: N, top: r.top, weak: r.weak, bad: r.bad }; }
      /* a passage that looks garbled only disqualifies itself when it is not clearly the best
         match: a strong score on a page full of species names is still the right page */
      var garb = function (r) { return (r.bad || 0) > 0.4 && (r.top || 0) < MINSCORE * 1.6; };
      var good = function (r) { return r.top >= MINSCORE && !r.weak && !garb(r); };
      /* visible books first: if the eight on the picker can answer, the hidden ones are never
         consulted at all */
      var rv = score(allTerms, true);
      if (good(rv)) return pack(rv);
      var r1 = score(allTerms);
      if (good(r1)) return pack(r1);
      /* second pass, the hint: keep only the words the books actually contain, and only
         when what is left is a specific term - so "أعراض البلهارسيا" still lands on the
         schistosoma page while "multiple sclerosis" still comes back not in the books */
      /* a word the books never use blocks the hint pass, unless it is just the frame of the
         question (symptoms, treatment, causes...). That is what keeps "multiple sclerosis"
         not-in-the-books while "أعراض البلهارسيا" still finds the page. */
      var blocking = allTerms.filter(function (w) { return !r1.df[w] && !FRAME[w] && w.length >= 5; });
      var rest = allTerms.filter(function (w) { return r1.df[w] > 0 && r1.df[w] <= RARE; });
      var blockingAll = TYPED.filter(function (w) { return !r1.df[w]; });
      if (!blockingAll.length && rest.length && rest.length < allTerms.length) {
        var r2 = score(rest);
        if (r2.top >= MINSCORE * 1.25 && !r2.weak && !garb(r2)) return pack(r2);
      }
      /* the student put it in their own words and the wording missed. Read the chapter the
         question landed closest to, then search again with the words that chapter itself
         uses: the subject is what he is asking about, not the phrase he happened to type.
         A term the books never use still blocks this, so "multiple sclerosis" stays not-in-
         the-books while "ليه الجاسترين بيزود الحمض" reaches the gastrin pages. */
      if (!blockingAll.length && r1.present && r1.present.length && r1.hits && r1.hits.length) {
        var qset = {}, i2;
        for (i2 = 0; i2 < allTerms.length; i2++) qset[allTerms[i2]] = 1;
        var freq = {}, top3 = r1.hits.slice(0, 3);
        top3.forEach(function (d) {
          var seen = {}, ws = norm(d.c.t).split(" ");
          for (var j = 0; j < ws.length; j++) {
            var w = ws[j];
            if (w.length < 5 || seen[w] || qset[w] || STOP[w] || FRAME[w]) continue;
            seen[w] = 1;
            freq[w] = (freq[w] || 0) + 1;
          }
        });
        var extra = Object.keys(freq).filter(function (w) { return freq[w] >= 2; }).slice(0, 12);
        if (extra.length) {
          var W = {};
          extra.forEach(function (w) { W[w] = 0.45; });
          var rc = score(allTerms.concat(extra), true, W);
          if (rc.top >= MINSCORE * 1.15 && !garb(rc)) return pack(rc);
          var rcAll = score(allTerms.concat(extra), false, W);
          if (rcAll.top >= MINSCORE * 1.15 && !garb(rcAll)) return pack(rcAll);
        }
      }
      return pack(r1);
    });
  }

  /* the student asks in their own words and the books use the index's words. One small call
     turns the question into the English terms a textbook index would file that subject under,
     and the search runs again with them. Only on a miss, and a failure here changes nothing. */
  function expandQuery(q) {
    if (!ready()) return Promise.resolve([]);
    var p = {
      sys: T().expandSys,
      user: String(q).slice(0, 400)
    };
    return runModel(p, function () {})
      .then(function (txt) {
        var raw = String(txt || "").toLowerCase().replace(/[^a-z0-9\s,;-]/g, " ").split(/[,;\n]+/);
        var seen = {}, out = [];
        raw.forEach(function (t) {
          t = t.replace(/\s+/g, " ").trim();
          if (t.length < 3 || t.length > 40 || seen[t]) return;
          if (/^(none|no terms|n a)$/.test(t)) return;
          seen[t] = 1; out.push(t);
        });
        return out.slice(0, 10);
      })
      .catch(function () { return []; });
  }

  /* dev hook: ?dbg=1 exposes the retrieval internals so a miss can be traced */
  if (/[?&]dbg=1/.test(location.search)) {
    window.__ret = { retrieve: retrieve, terms: terms, gloss: gloss, INDEX: function () { return INDEX; } };
  }

  /* ---------- language ---------- */
  /* these students read Arabic first: Jack speaks Arabic before they type anything, and
     only switches to English when the student writes in English */
  var LANG = "ar", HISTORY = [], ATTACH = null, LASTSCROLL = 0;
  var AR_SUB = { all: "كل المواد", pharmagit: "الأدوية \u00b7 الجهاز الهضمي", biogit: "الكيمياء الحيوية \u00b7 الجهاز الهضمي",
    pathology: "الباثولوجي", physiology: "الفسيولوجي", histology: "الهستولوجي",
    microbiology: "الميكروبيولوجي", anatomy: "التشريح", parasitology: "الطفيليات" };
  var L10N = {
    en: { sub: "Atlas AI Assistant", all: "All subjects", ph: "Ask from your books…",
      meta: "Searching %N books. Answers come from the books, not the internet.",
      noBooks: "The books are not uploaded yet.",
      intro: "Hey, Jack here. Ask me anything from your books and I'll answer from the pages, source under every answer.",
      nope: "Not in the books",
      thinking: "Looking through the books…",
      still: "Still on it, some pages are slow to read…",
      nopeBody: "That one's not in the books you've uploaded, and I'm not going to make it up. Try wording it the way the book would, or pick another subject.",
      nopeMention: "The book mentions it, it just does not cover that",
      mentionBody: "The word %T does appear in %B on page %P, but what you asked is not explained there. Ask about what that page actually covers.",
      mentionDmg: "The word %T does appear in %B on page %P, but that page came out of the scan garbled, so I will not cite it. Ask me about another part of that chapter.",
      blurry: "The page that covers this scanned badly, so I can't read enough of it to answer. Try another part of the chapter.",
      cross: "Heads up: this came from %B, not from %S.",
      crossMiss: "%S does not cover this, so the closest passage I have is in %B, page %P.",
      retry: "Try again",
      errSetup: "The answer service is not set up on the site yet.",
      errNet: "I cannot reach the service. Check the connection and try again.",
      errLimit: "Too many questions for now and the daily limit is used up. It resets after midnight Pacific time, so try again tomorrow.",
      errKey: "The Gemini key was rejected for this site. It has to be restricted to the atlas19-qena.github.io domain.",
      errBusy: "The service is not reachable right now. Try again in a moment.",
      errEmpty: "The reply came back empty. Try again.",
      errBooks: "I cannot read the book files. Reload the page and try again.",
      errHeld: "The service could not answer just now, so your answer did not come through. Try again in a moment. Here is the closest page to your question in the meantime:",
      errSign: "I lost your session. Sign in again and I will pick it straight up.",
      haveLead: "I have %N books in front of me:",
      introLead: "Which book do you want the opening of?",
      introAsk: "Name the subject and I will read you how it starts, page and all.",
      haveAsk: "Pick one, or just ask and I will find the page.",
      haveNone: "The books are not on the site yet, so there is nothing in front of me to read.",
      vague: "Which subject do you mean? Ask me the full question, or pick one of these:",
      errFn: "The answer service did not answer (%S). I am not loading the books instead - try again in a moment.",
      errNoBooks: "The books are not on the site yet, so I have nothing to search.",
      errSlow: "The books are taking too long to arrive. Ask me again in a moment and I will pick up where I stopped.",
      loadingBooks: "I am still pulling the books in. Your question is saved and goes out the moment they land.",
      readingImg: "Let me read what is written in the picture...",
      noText: "I looked at the picture and there is no readable text in it. Send me a clearer one, or type the question.",
      greet: ["Hey, Jack here. Ask me anything from your books and I'll answer from the pages, source under every answer.",
        "Jack. Pick a subject or just fire away, and I'll pull it out of your own books.",
        "Ready when you are. Ask from the books and the page comes with it.",
        "I'm Jack. Ask me the thing you keep forgetting and I'll dig out the page."],
      pageLine: "That one is on %B, p. %P.",
      leadLine: ["Here's what %B says on p. %P:", "Straight off %B, p. %P:", "%B puts it like this on p. %P:", "This is the bit from %B, p. %P:"],
      hiTime: ["Good morning%N.", "Good afternoon%N.", "Good evening%N."],
      greetNight: ["Still up? Good, so am I. Ask away%N.",
        "It\u2019s past midnight%N, which is when the real studying happens. What are we doing?",
        "I was reading. Ask me from the books and I will find the page%N."],
      longGap: "It has been a few days%N. No lecture, just pick it up where you left it.",
      backAgain: "Back again%N. Same chapter or something new?",
      guessCheck: "Hold on, let me check that against the page before I say yes.",
      errBig: "That file is too big. Keep it under 6 MB.",
      sawFile: "I can see you sent %F, but I can't read a picture without the key being set up. Once it is, I'll read it and tell you what's on it.",
      expandSys: "You are a medical textbook index. Turn the student's question into the English words and short phrases a textbook index would file that exact subject under: the anatomy, the physiology, the mechanism, the named substance or nerve, the pathology. 6 to 10 terms, lowercase, comma separated, nothing else. No explanation, no sentence, no Arabic. If the question is not about medicine or biology, return NONE.",
      readImgSys: "You read images. Return only the text written inside the image, exactly as it appears, in its own language and order, line by line. No commentary, no translation, no summary. If the image has no readable text, return exactly: NONE",
      readImgUser: "Read the text in this image.",
      imgRead: "There is an image with this message. Read the words written inside it before you answer - it may be a photo of a question, a slide, a page or handwriting. Answer what it asks using only the passages above, and give the page. If what it asks is not in the passages, say plainly that it is not in the books.",
      fileAsk: "The student attached a file. Read it first, then answer: if what is in it comes from the books, answer from the books and give the page; if it is a slide or their own notes, talk about it in your own voice and say plainly which part is not from the books.",
      pushBack: "Fair enough. Let me put the page back in front of us and we look at it together.",
      reactGood: ["That page is the one carrying the idea. Worth a second read.", "The book's careful here, so keep its wording.", "Short page, but the whole idea's sitting in it."],
      reactFollow: ["Same page, one step deeper.", "Still on this section."],
      askBack: ["Want me to carry on from p. %P?", "Shall I pull the three lines you actually need from p. %P?", "Do you want it short, or with the page's own wording?"],
      askBackSocial: ["So what are we starting with?", "Which subject tonight?", "Name the chapter and I'll start with you."],
      idleNudge: ["Still here, doc. Say the word and I'll turn the last answer into questions.", "Whenever you're ready. There's enough on that page to quiz you on.", "Leaving you to think. When you're done, I've got questions on what we just read."],
      social: {
        who: ["Jack. Fourth year at Qena, two years ahead of you. I sat these books, and honestly the pages are still in my head.",
          "I'm Jack. Did this year two years back, so ask me from the books and I'll give you the page."],
        hi: ["Hey. What are we doing today?", "Here. Ask me anything from the books.", "Good, you came. What's first?"],
        thanks: ["Any time. That's what I'm here for.", "You're welcome. Keep that page open, it's worth it.", "No problem. Anything else from that chapter?"],
        proud: ["That one was yours, doc. The page just agreed with you.", "Good. Now say it back to me without the page open.", "That's how it should feel. Want the harder one on the same page?"],
        praise: ["That's the book, not me.", "Glad it landed. Want it in the book's own wording?", "Good. Now let's see if it sticks, want a question on it?"],
        stress: ["Breathe. You're further along than you think. Tell me the chapter that scares you most and we start there.",
          "That feeling's normal. Pick one chapter, we do it together, then rest."],
        lost: ["Fair. Tell me which line lost you and I'll take it apart.", "Let's slow down. Which part: the name, the mechanism, or why it matters?"],
        bye: ["Later, doc. The books aren't going anywhere.", "Go rest. The books will be here."]
      },
      followSets: [["Explain more", "Ask me an MCQ", "Which page?"],
        ["Go deeper", "Quiz me on this", "Which page?"],
        ["Say it simpler", "Test me", "Which page?"]],
      follow: ["Explain more", "Ask me an MCQ", "Which page?"] },
    ar: { sub: "مساعد ATLAS الذكي", all: "كل المواد", ph: "اسأل من كتبك…",
      meta: "بدور في %N كتاب. الإجابة من الكتب نفسها، مش من الإنترنت.",
      noBooks: "الكتب لسه ما اترفعتش.",
      intro: "مساعدك في المذاكرة، اسمي Jack. اسألني من كتبك وأنا أجاوب من الصفحات، والمصدر تحت كل إجابة.",
      nope: "مش موجود في الكتب",
      thinking: "بيدور في الكتب…",
      still: "لسه بيدور، فيه صفحات بتبقى بطيئة…",
      nopeBody: "الحتة دي مش في الكتب اللي مرفوعة، وأنا مش هخترعلك. جرّب تصيغها زي ما الكتاب بيقول، أو اختار مادة تانية.",
      nopeMention: "الكتب بتذكرها، بس مش بتشرحها",
      mentionBody: "كلمة %T موجودة في %B صفحة %P، بس اللي انت سألت عنه مش متشرح هناك. اسألني عن اللي الصفحة دي بتقوله فعلاً.",
      mentionDmg: "كلمة %T موجودة في %B صفحة %P، بس الصفحة دي سكانها مش واضح فمش هستشهد بيها. اسألني عن حتة تانية في نفس الفصل.",
      blurry: "الصفحة اللي بتغطي السؤال دي سكانها وحش، فمش قادر أقراها كويس. جرّب حتة تانية من الفصل.",
      cross: "خد بالك: الإجابة دي من %B، مش من %S.",
      crossMiss: "الموضوع ده مش في %S، فأقرب حتة لقيتهالك في %B صفحة %P.",
      retry: "جرّب تاني",
      errSetup: "خدمة الإجابات لسه مش متظبطة على الموقع.",
      errNet: "مش قادر أوصل للخدمة. اتأكد من النت وجرّب تاني.",
      errLimit: "الأسئلة كتير دلوقتي والحد اليومي خلص. بيتجدد بعد نص الليل بتوقيت المحيط الهادي، فجرّب بكرة.",
      errKey: "مفتاح Gemini مرفوض للموقع ده. لازم يكون مقيّد بدومين atlas19-qena.github.io.",
      errBusy: "الخدمة مش متاحة دلوقتي. جرّب بعد لحظة.",
      errEmpty: "الرد رجع فاضي. جرّب تاني.",
      errBooks: "مش قادر أقرا ملفات الكتب. اعمل ريفريش وجرّب تاني.",
      errHeld: "الخدمة مش متاحة دلوقتي فمقدرتش أجيب الإجابة. جرّب تاني بعد لحظة، ودي أقرب صفحة لسؤالك في الوقت الحالي:",
      errSign: "الجلسة ضاعت. اعمل تسجيل دخول تاني وأنا أكمل من مكاني.",
      haveLead: "قدامي %N كتب:",
      introLead: "مقدمة أنهي كتاب؟",
      introAsk: "قولي المادة وأنا أقرا لك بدايتها بالصفحة.",
      haveAsk: "اختار واحد، أو اكتب سؤالك وأنا أدور على الصفحة.",
      haveNone: "الكتب لسه مرفوعة على الموقع، فمفيش حاجة قدامي أقراها.",
      vague: "تقصد أنهي مادة؟ اكتب السؤال كامل، أو اختار واحدة من دول:",
      errFn: "خدمة الإجابة مش ردّت (%S). مش هنزّل الكتب بدالها، جرّب تاني بعد لحظة.",
      errNoBooks: "الكتب لسه مرفوعة على الموقع، فمفيش حاجة أدور فيها.",
      errSlow: "الكتب بتاخد وقت أوي توصل. اسألني تاني بعد لحظة وأنا أكمل من حيث وقفت.",
      loadingBooks: "لسه بجيب الكتب. سؤالك محفوظ وهطلع بيه أول ما توصل.",
      readingImg: "خليني أقرا اللي مكتوب في الصورة...",
      noText: "بصيت في الصورة ومفيش فيها كلام يتقرا. ابعتها أوضح، أو اكتب السؤال بنفسك.",
      greet: ["مساعدك في المذاكرة، اسمي Jack. اسألني من كتبك وأنا أجاوب من الصفحات، والمصدر تحت كل إجابة.",
        "أنا Jack. اختار مادة أو اسأل على طول، وأنا هجيب الإجابة من كتبك.",
        "جاهز. اسأل من الكتب والصفحة بتيجي مع الإجابة.",
        "أنا Jack. اسألني اللي بتنساه، وأنا هلاقيه في الصفحات."],
      pageLine: "دي في %B · p. %P.",
      leadLine: ["بص، اللي في %B ص %P بيقول كده:", "ده نص اللي في %B ص %P:", "الكتاب في %B ص %P بيقول:", "أهو الكلام اللي في %B ص %P:"],
      hiTime: ["صباح الخير%N.", "مساء الخير%N.", "مساء الخير%N."],
      greetNight: ["لسه صاحي يا دكتور%N؟ أنا كمان. اسأل وأنا أدور.",
        "بعد نص الليل%N، ده الوقت اللي المذاكرة بتحصل فيه بجد. نبدأ بإيه؟",
        "كنت بقرا. اسألني من الكتب وأنا أطلعلك الصفحة%N."],
      longGap: "بقالك كام يوم غايب%N. مفيش محاضرة، بس نكمل من حيث وقفنا.",
      backAgain: "رجعت تاني%N. نفس الفصل ولا حاجة جديدة؟",
      guessCheck: "استنى، خليني أشوف الصفحة الأول قبل ما أقول صح.",
      errBig: "الملف كبير أوي. خليه أقل من 6 ميجا.",
      sawFile: "شايف إنك بعت %F، بس مش قادر أقرا صورة من غير المفتاح. أول ما يتحط هقراها وأقولك فيها إيه.",
      expandSys: "انت فهرس كتاب طب. حوّل سؤال الطالب لكلمات وعبارات إنجليزي زي اللي الفهرس بيفهرس بيها الموضوع ده بالظبط: التشريح، الفسيولوجي، الميكانيزم، المادة أو العصب بالاسم، الباثولوجي. من 6 لـ 10 كلمات، سمول، مفصولة بفاصلة، ومفيش أي حاجة تانية. مفيش شرح ولا جملة ولا عربي. لو السؤال مش عن الطب أو البيولوجي، رجّع NONE.",
      readImgSys: "انت بتقرا الصور. رجّع بس النص المكتوب جوه الصورة، زي ما هو بالحرف، بلغته وترتيبه سطر سطر. مفيش تعليق ولا ترجمة ولا تلخيص. لو مفيش نص يتقرا، رجّع كلمة واحدة: NONE",
      readImgUser: "اقرا النص اللي في الصورة دي.",
      imgRead: "مع الرسالة صورة. اقرا الكلام المكتوب جواها قبل ما تجاوب - ممكن تكون صورة سؤال أو سلايد أو صفحة أو خط إيد. جاوب اللي بتسأله من المقاطع اللي فوق بس، وهات الصفحة. ولو اللي بتسأله مش في المقاطع، قول بصراحة إنه مش في الكتب.",
      fileAsk: "الطالب بعت ملف. اقراه الأول وبعدين رد: لو اللي فيه من الكتب، جاوب من الكتب وهات الصفحة؛ ولو سلايد أو مذكراته، اتكلم عنه بصوتك وقول بصراحة أنهي جزء مش من الكتب.",
      pushBack: "حقك عليّا. خليني أرجّعلك الصفحة ونبصلها سوا.",
      reactGood: ["الباب ده هو اللي شايل الفكرة، يستاهل تقراه مرتين.", "الكتاب دقيق في الجزء ده، خليك في صياغته.", "باب قصير بس الفكرة كلها جواه."],
      reactFollow: ["على نفس الصفحة، خطوة أعمق.", "مكملين في نفس الجزء."],
      askBack: ["تحب أكمّل من p. %P؟", "أجيبلك التلات سطور اللي محتاجها فعلًا من p. %P؟", "عايزها قصيرة ولا بصياغة الصفحة زي ما هي؟"],
      askBackSocial: ["طيب نبدأ بإيه؟", "أنهي مادة الليلة؟", "قولي الفصل وأنا أبدأ معاك."],
      idleNudge: ["لسه هنا يا دكتور. قولي وأنا أحوّل آخر إجابة أسئلة.", "وقت ما تجهز. الصفحة دي فيها كفاية نسأل عليها.", "سايبك تفكر. لما تخلص، عندي أسئلة على اللي قريناه."],
      social: {
        who: ["أنا Jack، سنة رابعة قنا، قبلَك بسنتين. قريت الكتب دي وحافظ صفحاتها.",
          "أنا Jack. عدّيت السنة دي قبلك، فاسألني من الكتب وأنا أقولك الصفحة."],
        hi: ["أهلاً. نبدأ بإيه؟", "أيوة، أنا هنا. اسأل من الكتب.", "حلو إنك جيت. إيه أول حاجة؟"],
        thanks: ["العفو. أنا موجود لكده.", "ولا يهمك. الصفحة دي تستاهل تفضل مفتوحة قدامك.", "مفيش مشكلة. فيه حاجة تانية في الفصل ده؟"],
        proud: ["دي كانت من دماغك انت. الكتاب بس وافقك.", "تمام. قولهالي دلوقتي من غير ما تبص للصفحة.", "كده صح. عايز الأصعب اللي على نفس الصفحة؟"],
        praise: ["ده الكتاب مش أنا.", "حلو إنها وصلت. عايزها بصياغة الكتاب نفسها؟", "تمام. نشوف بقى هتفضل في دماغك؟ عايز سؤال عليها؟"],
        stress: ["خد نفس. انت ماشي أحسن مما فاكر. قولي أنهي فصل مرعبك أكتر ونبدأ بيه.",
          "الإحساس ده طبيعي. اختار فصل واحد، نخلصه مع بعض، وبعدين ترتاح."],
        lost: ["عادي. قولي أنهي سطر اللي ضيّعك وأنا أفكّكه.", "نهدّي. أنهي جزء: الاسم، الميكانيزم، ولا ليه بيتقال؟"],
        bye: ["بالتوفيق. ارجع قبل الامتحان.", "روح ترتاح. الكتب هتفضل هنا."]
      },
      followSets: [["فسّر أكتر", "اسألني MCQ", "أنهي صفحة؟"],
        ["كمّل", "اختبرني", "أنهي صفحة؟"],
        ["بسّطها", "اسألني أسئلة", "أنهي صفحة؟"]],
      follow: ["فسّر أكتر", "اسألني MCQ", "أنهي صفحة؟"] }
  };
  /* what the student attached, shown in the composer until it is sent or removed */
  function showAttachChip() {
    if (!root) return;
    var old = root.querySelector(".jk-file");
    if (old) old.remove();
    if (!ATTACH) return;
    var bar = root.querySelector(".jk-input");
    var chip = document.createElement("div");
    chip.className = "jk-file";
    var thumb = /^image\//.test(ATTACH.mime)
      ? '<img src="' + ATTACH.dataUrl + '" alt="">'
      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>';
    chip.innerHTML = thumb + '<span>' + esc(ATTACH.name) + '</span><button type="button" aria-label="Remove">×</button>';
    chip.querySelector("button").onclick = function () { ATTACH = null; showAttachChip(); };
    bar.parentNode.insertBefore(chip, bar);
  }
  function flashMeta(msg) {
    if (!elMeta) return;
    elMeta.hidden = false;
    elMeta.textContent = msg;
    setTimeout(function () { if (elMeta) elMeta.hidden = true; }, 4000);
  }
  function fill(s, b, sel, page) {
    return String(s).replace("%B", b).replace("%S", sel).replace("%P", page == null ? "" : page);
  }
  /* a short, readable excerpt: drop the all-caps OCR heading, strip the junk the scan
     leaves at the edges, start on a clean sentence and end on one where it can */
  /* scan numbering leaks into the text: "D- Malabsorption tests:", "1-Fecal fat testing: ."
     - the marker is not part of what the book says, so it goes, and so does the stray
     colon-period the scan leaves behind */
  function tidyNum(x) {
    return String(x == null ? "" : x)
      .replace(/(^|[\s(])\d{1,2}\s*[-.)]\s*(?=[A-Za-z\u0600-\u06FF])/g, "$1")
      .replace(/^\s*[A-Za-z]\s*[-.)]\s+(?=[A-Za-z\u0600-\u06FF])/gm, "")
      .replace(/[:;]\s*\.\s*/g, ": ")
      .replace(/\s+([.,;:])/g, "$1");
  }
  function trimJunk(x) {
    return String(x || "")
      /* the scan leaves guillemets, registration marks and stray symbols mid-passage */
      .replace(/[\u00ab\u00bb\u2039\u203a]/g, "")
      .replace(/\(R\)|\u00ae/g, "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[^\p{L}\p{N}]+/u, "")
      .replace(/[^\p{L}\p{N}.!?%)\]]+$/u, "")
      .trim();
  }
  /* a real sentence end: punctuation followed by a space and a capital, never a full stop
     dropped inside a phrase like "Katayama. fever" */
  function sentenceEnd(x, n) {
    var win = x.slice(0, n), re = /[.!?](?=\s+[A-Z0-9\u0600-\u06FF]|\s*$)/g, m, best = -1;
    while ((m = re.exec(win))) best = m.index;
    return best;
  }
  function parensClosed(x) {
    var open = 0;
    for (var i = 0; i < x.length; i++) {
      if (x.charAt(i) === "(") open++;
      else if (x.charAt(i) === ")") open = Math.max(0, open - 1);
    }
    return open === 0;
  }
  function excerpt(t, n) {
    var w = String(t || "").replace(/\s+/g, " ").trim().split(" ");
    /* OCR runs the page heading in caps: drop the leading all-caps words, keep the sentence */
    while (w.length > 3 && w[0].length > 1 && w[0] === w[0].toUpperCase() && /^[A-Z][A-Z\-]+$/.test(w[0])) w.shift();
    /* a full stop the OCR left mid-phrase ("Katayama. fever") is not a sentence end */
    var x = trimJunk(w.join(" ")).replace(/\.(?=\s+[a-z])/g, "")
      /* the scan's bullet sometimes OCRs as a lone "e" in front of a label */
      .replace(/(^|[.:;]\s+)e\s+(?=[A-Z][a-z]+ )/g, "$1");
    /* the passage usually begins mid-sentence: start at the next clean sentence */
    if (/^[a-z]/.test(x)) {
      var m = /[.:;]\s+(?=[A-Z])/.exec(x.slice(0, 160));
      if (m) x = trimJunk(x.slice(m.index + m[0].length));
    }
    if (x.length <= n) return x;
    var win = x.slice(0, n);
    var stop = sentenceEnd(x, n);
    if (stop < 0) stop = sentenceEnd(x, Math.floor(n * 1.7));
    var out = "";
    if (stop > n * 0.35) out = x.slice(0, stop + 1);
    if (!out || !parensClosed(out)) {
      /* no clean sentence end, or it would end inside an open bracket: fall back to a word
         cut, and if the bracket is still open drop back to before it */
      var sp = win.lastIndexOf(" ");
      out = sp > n * 0.5 ? win.slice(0, sp) : win;
      var guard = 0;
      while (out && !parensClosed(out) && guard++ < 6) {
        var p = out.lastIndexOf("(");
        if (p < 0) break;
        out = out.slice(0, p);
        var sp2 = out.lastIndexOf(" ");
        if (sp2 > 0) out = out.slice(0, sp2);
      }
      return trimJunk(out) + "\u2026";
    }
    return trimJunk(out);
  }
  /* Arabic sentences quote English terms, and one RTL paragraph reorders them: the leading
     letter jumps, a number lands mid-line, the closing period flips side. Every Latin run
     gets its own LTR isolate, so the Arabic around it cannot pull it apart. */
  var LATIN_RUN = /[A-Za-z][A-Za-z0-9'\u2019\-]*(?:[ \t,.;:()\/+%&]+[A-Za-z0-9][A-Za-z0-9'\u2019\-]*)*/g;
  function isolateLatin(root) {
    if (!root || !document.createTreeWalker) return;
    var w = document.createTreeWalker(root, 4, null, false), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var s = node.nodeValue;
      if (!s || !/[\u0600-\u06FF]/.test(s) || !/[A-Za-z]/.test(s)) return;
      if (node.parentNode && String(node.parentNode.nodeName).toUpperCase() === "BDI") return;
      var frag = document.createDocumentFragment(), last = 0, m, hit = false;
      LATIN_RUN.lastIndex = 0;
      while ((m = LATIN_RUN.exec(s))) {
        var t = m[0].replace(/[.,;:)]+$/, "");
        /* "the Arabic article glued to an English term" travels with it, or the isolate
           mirrors it to the wrong end of the line */
        var art = /(^|\s)(\u0627\u0644\u0640?)$/.exec(s.slice(0, m.index));
        if (art) t = art[2] + t;
        if (t.length < 2) continue;
        var end = m.index + t.length;
        /* a bracket touching the term belongs to it: left outside the isolate it mirrors and
           lands on the wrong side of the English words */
        if (s.charAt(end) === "(" || s.charAt(end) === "[") { t += s.charAt(end); end++; }
        /* a full stop or comma right after the term belongs to it too, or it floats away from
           the word on a space of its own */
        if (s.charAt(end) === "." || s.charAt(end) === ",") { t += s.charAt(end); end++; }
        var lead = m.index > 0 ? s.charAt(m.index - 1) : "";
        if (lead === ")" || lead === "]") { t = lead + t; m = { index: m.index - 1 }; }
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        /* "وH2 blockers" typed without a space would glue the Arabic letter to the term */
        var before = m.index > 0 ? s.charAt(m.index - 1) : "";
        if (/[\u0600-\u06FF\u0640]/.test(before)) frag.appendChild(document.createTextNode(" "));
        var bdi = document.createElement("bdi");
        bdi.setAttribute("dir", "ltr");
        /* a short term stays on one line: "psoas major" must not break into "psoas" / "major"
           at a line end, which reads like the words swapped places */
        if (t.length <= 34) bdi.style.whiteSpace = "nowrap";
        bdi.textContent = t;
        frag.appendChild(bdi);
        last = end; hit = true;
      }
      if (!hit) return;
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  /* the page answer: the Arabic sentence keeps the book and the page, and the quoted page
     text sits in its own LTR block underneath, so neither line can reorder the other */
  function pageAnsHTML(h0) {
    var b = subName(h0.c.id, bookName(h0.c.id));
    var ex = excerpt(h0.c.t, 100);
    if (LANG === "ar") {
      return '<div class="jk-lead">' + esc(fill(T().pageLine, b, "", h0.c.p)) + '</div>' +
        '<div class="jk-quote" dir="ltr" lang="en">' + esc(ex) + '</div>';
    }
    return esc(fill(T().pageLine, b, "", h0.c.p) + " " + ex);
  }
  function T() { return L10N[LANG] || L10N.en; }
  /* a different hello each time the panel opens, remembered across reloads in this tab */
  function nextGreet() {
    var n = 0;
    try { n = parseInt(sessionStorage.getItem("jackGreet") || "0", 10) || 0; sessionStorage.setItem("jackGreet", String(n + 1)); } catch (e) {}
    var night = partOfDay() === "night" && T().greetNight;
    var g = night ? T().greetNight : (T().greet || [T().intro]);
    return g[n % g.length].replace("%N", "");
  }
  /* a first visit gets the introduction; a return visit opens on where they left off */
  function greetLine() {
    var m = memLoad(), ar = LANG === "ar", last = memLast();
    var nm = m.name ? (ar ? " يا " + m.name : ", " + m.name) : "";
    /* coming back after days away is its own moment, and so is a 2 a.m. visit */
    if (m.visits > 1 && gapDays() >= 3 && T().longGap) {
      return String(T().longGap).replace("%N", nm) + (last && last.b && last.p ? (ar ? " كنا في " + last.b + " ص " + last.p + "." : " We were on " + last.b + ", page " + last.p + ".") : "");
    }
    if (m.name && last && last.b && last.p) {
      return ar
        ? "أهلاً بيك تاني يا " + m.name + ". آخر مرة كنا في " + last.b + " ص " + last.p + ". نكمل من هناك ولا نبدأ حاجة جديدة؟"
        : "Welcome back, " + m.name + ". Last time we were in " + last.b + ", page " + last.p + ". Carry on from there, or start something new?";
    }
    if (m.name) {
      return ar ? "أهلاً يا " + m.name + ". جاهز، اسأل من الكتب." : "Hi " + m.name + ". Ready when you are, ask from the books.";
    }
    if (last && last.q) {
      return ar
        ? "نورت تاني. آخر مرة سألت عن «" + last.q + "». نكمل في نفس الحتة؟"
        : "Good to see you again. Last time you asked about \u201c" + last.q + "\u201d. Shall we carry on there?";
    }
    return nextGreet();
  }

  /* ---------- the social layer ----------
     A student who says hello, thanks him or says he is scared gets a person back, not a
     search box. These are answered here, with no model and no key, so they always land. */
  var PICKN = {}, REACTC = 0, ASKN = 0, FSET = 0;
  function pick(key, arr) {
    if (!arr || !arr.length) return "";
    var n = PICKN[key] || 0;
    PICKN[key] = n + 1;
    return arr[n % arr.length];
  }
  function nWords(q) { return norm(q).split(" ").filter(Boolean).length; }
  /* the student's name, if they ever said it: kept for the tab */
  function captureName(q) {
    var m = /(?:اسمي|انا اسمي|my name is|i am|i'm)\s+([\u0600-\u06FF]{2,14}|[A-Za-z]{2,14})/i.exec(String(q || ""));
    if (!m) return;
    var n = m[1].trim().replace(/[.,\u060c\u061b;:!?]+$/, "");
    if (/^(مش|تعبان|فاهم|فاهمه|لسه|من|في|عايز|محتاج|sorry|not|fine|ok|okay)$/.test(norm(n))) return;
    memName(n);
    try { sessionStorage.setItem("jackName", n); } catch (e) {}
  }
  /* ---------- what he remembers about this student ----------
     One small record, kept in this browser only: the name they gave him, the last few things
     they asked, and the subjects and pages they keep coming back to. Nothing is sent
     anywhere, and clearing site data clears it. A reload, a return tomorrow, or opening the
     app again all read the same record. */
  var MEMKEY = "jackMem.v1", MEM = null;
  function memLoad() {
    if (MEM) return MEM;
    var d = null;
    try { d = JSON.parse(localStorage.getItem(MEMKEY) || "null"); } catch (e) {}
    if (!d || typeof d !== "object") d = { name: "", visits: 0, turns: [], topics: {}, pages: {} };
    if (!Array.isArray(d.turns)) d.turns = [];
    if (!d.topics || typeof d.topics !== "object") d.topics = {};
    if (!d.pages || typeof d.pages !== "object") d.pages = {};
    MEM = d;
    return MEM;
  }
  function memSave() { try { localStorage.setItem(MEMKEY, JSON.stringify(MEM)); } catch (e) {} }
  function memVisit() {
    var m = memLoad();
    m.visits = (m.visits || 0) + 1;
    m.seen = Date.now();
    memSave();
    return m;
  }
  function memName(n) {
    if (!n) return "";
    var m = memLoad();
    m.name = n;
    m.named = m.named || Date.now();
    memSave();
    return n;
  }
  /* the language they write in is part of remembering them */
  function memLang(l) {
    if (!l) return;
    var m = memLoad();
    if (m.lang === l) return;
    m.lang = l;
    memSave();
  }
  /* one finished exchange: what was asked and where it landed */
  function memTurn(q, sub, page, book) {
    var m = memLoad(), t = String(q || "").slice(0, 160);
    if (!t) return m;
    m.turns.push({ q: t, s: sub || "", p: page || 0, b: book || "", t: Date.now() });
    if (m.turns.length > 40) m.turns = m.turns.slice(-40);
    if (sub) m.topics[sub] = (m.topics[sub] || 0) + 1;
    if (book && page) m.pages[book + " p." + page] = (m.pages[book + " p." + page] || 0) + 1;
    memSave();
    return m;
  }
  function memLast() {
    var m = memLoad();
    return m.turns.length ? m.turns[m.turns.length - 1] : null;
  }
  /* the subject they keep coming back to, once it is a pattern rather than a single question */
  function memStuck() {
    var m = memLoad(), best = null, n = 0;
    Object.keys(m.topics).forEach(function (k) { if (m.topics[k] > n) { n = m.topics[k]; best = k; } });
    return n >= 3 ? { sub: best, n: n } : null;
  }
  function memCount(sub) { var m = memLoad(); return m.topics[sub] || 0; }
  function myName() {
    var m = memLoad();
    if (m.name) return m.name;
    try { return sessionStorage.getItem("jackName") || ""; } catch (e) { return ""; }
  }
  function partOfDay() {
    var h = new Date().getHours();
    return (h >= 23 || h < 5) ? "night" : h < 12 ? "morning" : h < 17 ? "day" : "evening";
  }
  /* the hour, in words, for the prompt: he should be able to notice a 2 a.m. question */
  function clockLine() {
    var d = new Date(), h = d.getHours();
    var p = h < 5 ? "the middle of the night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 22 ? "evening" : "late evening";
    return (h < 10 ? "0" + h : h) + ":00, " + p;
  }
  function gapDays() {
    var m = memLoad();
    if (!m.seen) return 0;
    return Math.floor((Date.now() - m.seen) / 86400000);
  }
  function timeHi() {
    var h = new Date().getHours();
    var s = (h >= 23 || h < 5) ? (T().greetNight || T().hiTime[2]) : T().hiTime[h < 12 ? 0 : h < 18 ? 1 : 2];
    var n = myName();
    return String(s).replace("%N", n ? (LANG === "ar" ? " يا " + n : ", " + n) : "");
  }
  /* a whole message that is social, not a question about the books */
  function socialIntent(q) {
    var s = norm(q), w = nWords(q), S = T().social;
    if (!s || !S) return null;
    var short = w <= 6;
    if (/انت مين|مين انت|اسمك|who are you|what are you|are you a (robot|bot|ai|machine)/.test(s))
      return { k: "who", face: "wink", r: pick("who", S.who) };
    if (short && /^(شكرا|متشكر|تسلم|ميرسي|thanks|thank you|thx|thanx)/.test(s))
      return { k: "thanks", face: "happy", r: pick("thx", S.thanks) };
    if (short && !/[?؟]/.test(q) && /(حليتها|حلتها|جبتها صح|جبتها|عرفتها|عرفت الاجابه|اجابتي صح|الإجابة صح|طلعت صح|طلعت غلط|got it right|i got it|nailed it|i was right)/.test(s))
      return { k: "proud", face: "trophy", state: "proud", r: pick("proud", S.proud) };
    if (short && !/[?؟]/.test(q) && /(حلو|جميل|برافو|عاش|ممتاز|تحفه|nice|great|awesome|perfect)/.test(s))
      return { k: "praise", face: "celebrate", r: pick("praise", S.praise) };
    if (short && /^(باي|سلام|تصبح علي خير|bye|good night|see you)/.test(s))
      return { k: "bye", face: "wink", r: pick("bye", S.bye), noAsk: true };
    if (short && /^(اهلا|هلا|هاي|سلام|ازيك|صباح الخير|مساء الخير|كيف حالك|كيفك|اخبارك|ايه الاخبار|إيه الأخبار|عامل ايه|عامله ايه|انت عامل ايه|how are you|how are you doing|hows it going|whats up|sup|hello|hi|hey|yo)/.test(s))
      return { k: "hi", face: "wink", r: pick("hi", S.hi) };
    if (short && /مش فاهم|مش فاهمه|مش واضح|مش مستوعب|i dont get it|dont get it|confused|makes no sense/.test(s))
      return { k: "lost", face: "confused", r: pick("lost", S.lost) };
    /* a stressed message is rarely six words long, so this one reads the whole line */
    if (isStressed(s) && w <= 14 && !/[?؟]/.test(q)) return { k: "stress", face: "happy", loop: "care", r: pick("stress", S.stress), noAsk: true };
    return null;
  }
  /* the student stating something as fact ("so it spreads by touch?") is not the same as
     asking - he checks it against the page instead of answering it as a question */
  /* the student says he is wrong: he does not argue, he goes back to the page */
  function isPushback(q) {
    var s = norm(q);
    return /^(لا|لأ|مش صح|غلط|مش كده|مش كدا|مش ده|انت غلط)/.test(s) && /(مش|غلط|لا)/.test(s) ||
      /^(no|nope|wrong|that.s wrong|not right|you.re wrong|that is wrong)\b/.test(s);
  }
  function isGuess(q) {
    var s = norm(q), qm = /[?\u061f]\s*$/.test(String(q).trim());
    if (!qm) return false;
    return /^(يعني|معناها|معناه|هو |هي |صح |كده يعني|كدا يعني|طب هو |طيب هو )/.test(s) ||
      /^(so |does |do |is it |is that |means |that means |so it |so that )/.test(s);
  }
  function isStressed(s) {
    return /تعبان|مش قادر|مضغوط|متوتر|خايف|قلقان|مش نايم|مرهق|stressed|nervous|exhausted|burned out/.test(s) ||
      /الامتحان (بكره|قرب|قريب|الاسبوع)|exam (is )?(tomorrow|soon|next week)/.test(s);
  }
  /* a real question that also carries a feeling: the feeling gets one line above the answer */
  function tone(q) {
    var s = norm(q);
    if (isStressed(s)) return "stress";
    if (/مش فاهم|مش فاهمه|i dont get it|confused|makes no sense/.test(s)) return "lost";
    return null;
  }
  /* a short line in his own voice, above the answer: a reaction, not decoration */
  function reactLine(q, r, opts) {
    var tn = tone(q);
    if (tn) return pick("tone", T().social[tn]);
    if (opts && opts.follow) return (REACTC++ % 3 === 0) ? pick("rf", T().reactFollow) : "";
    if ((r && r.top || 0) >= MINSCORE * 1.7 && (REACTC++ % 2 === 0)) return pick("rg", T().reactGood);
    return "";
  }
  function prependReact(d, line) {
    if (!line) return;
    var b = bubble(d);
    if (!b) return;
    var e = document.createElement("div");
    e.className = "jk-react";
    e.textContent = line;
    b.insertBefore(e, b.firstChild);
    isolateLatin(b);
  }
  /* he asks back, on the page he just used, on every other answer */
  /* a subject they keep returning to gets said out loud, once per subject per visit */
  var STUCKN = {};
  function memNote(d, hits) {
    if (!hits || !hits.length) return;
    var sub = hits[0].c.id, ar = LANG === "ar";
    if (STUCKN[sub]) return;
    var n = memCount(sub);
    if (n < 2) return;
    STUCKN[sub] = 1;
    var b = bubble(d);
    if (!b) return;
    var e = document.createElement("div");
    e.className = "jk-note jk-mem";
    e.textContent = ar
      ? "دي تالت مرة تسأل في " + bookName(sub) + " — واضح إنه ده اللي شاغلك. نثبت عليه؟"
      : "That is the third question in " + bookName(sub) + ". Looks like that is what you are stuck on - shall we stay on it?";
    b.insertBefore(e, b.firstChild);
  }
  var PAGE = 0;
  /* the book the router named for this question, used when the student left the subject on
     "all": it is the only signal the panel has for the book they meant */
  var LASTROUTE = "";
  function addAskBack(d, hits) {
    memNote(d, hits);
    if (!hits || !hits.length) return;
    if ((ASKN++ % 2) !== 0) return;
    var b = bubble(d);
    if (!b) return;
    var e = document.createElement("div");
    e.className = "jk-ask";
    var line = String(pick("ask", T().askBack)).replace("%P", PAGE || hits[0].c.p);
    var nm = myName();
    if (nm && (ASKN % 3) === 0) line = line.replace(/^/, LANG === "ar" ? "يا " + nm + "، " : nm + ", ");
    e.textContent = line;
    b.appendChild(e);
  }
  /* the three ways forward change wording from answer to answer, so the bar is not a form */
  function followLabels() {
    var sets = T().followSets || [T().follow];
    return sets[FSET++ % sets.length];
  }
  /* "what have you got": a catalogue question, answered from the index with no search and no
     model, in his own voice, then the invitation to ask */
  function isHaveQ(q) {
    var s = norm(q);
    if (nWords(q) > 9) return false;
    return /^(عندك ايه|عندك إيه|عندك اية|ايه عندك|إيه عندك|فيه ايه|فيه إيه|بتعرف ايه|بتعرف إيه|بتعرف اية|انت بتعرف ايه|ايه الكتب|إيه الكتب|الكتب اللي عندك|what do you have|what have you got|what can i ask|what subjects|which subjects|what books|what can you do|help)$/.test(s);
  }
  /* "اشرح لي مقدمة الكتب": an overview of the books is not a keyword lookup, and it must never
     come back as "not in the books". He says which book he wants the opening of */
  /* the question shapes that need understanding rather than a lookup */
  function isHardShape(q) {
    var s = norm(q);
    if (nWords(q) > 26) return true;
    return /(اشرح|فسر|وضح|علل|قارن|الفرق|فرق بين|ليه|ليه بتحصل|ازاي|إزاي|بتحصل ازاي|mechanism|explain|why|how does|how do|compare|difference between|versus| vs |overview|مقدم|introduction|نظره عامه|نظرة عامة)/.test(s);
  }
  function isIntroQ(q) {
    var s = norm(q);
    if (nWords(q) > 12) return false;
    return /(مقدم|مقدمة|intro|introduction|overview|نظره عامه|نظرة عامة|ملخص الكتاب|ابدأ من الاول|ابدأ من الأول|الفهرس|index of the book|start of the book)/.test(s);
  }
  function showIntroOffer(d) {
    face("happy"); jkState("answer");
    var names = subjectNames();
    if (!names.length) { setAns(d, fmt(T().haveNone)); return; }
    var html = '<b>' + esc(T().introLead) + '</b>' +
      '<div class="jk-subs">' + names.map(function (n) {
        return '<span class="jk-sub" dir="ltr">' + esc(n) + '</span>';
      }).join("") + '</div>' +
      '<div class="jk-note jk-mem">' + esc(T().introAsk) + '</div>';
    setAns(d, html);
  }
  function subjectNames() {
    /* every book he has, including the ones kept off the picker: a catalogue question is
       answered with the full shelf, not with the chips */
    var list = (INDEX && INDEX.subjects) || [];
    var seen = {}, out = [];
    list.forEach(function (x) {
      var n = String(x.book || x.name || x.id);
      if (!n || seen[n]) return;
      seen[n] = 1; out.push(n);
    });
    return out;
  }
  function showHave(d) {
    face("happy"); jkState("answer");
    var names = subjectNames();
    if (!names.length) { setAns(d, fmt(T().haveNone)); return; }
    var html = '<b>' + esc(String(T().haveLead).replace("%N", String(names.length))) + '</b>' +
      '<div class="jk-subs">' + names.map(function (n) {
        return '<span class="jk-sub" dir="ltr">' + esc(n) + '</span>';
      }).join("") + '</div>' +
      '<div class="jk-note jk-mem">' + esc(T().haveAsk) + '</div>';
    setAns(d, html);
  }
  /* a message too vague to search gets a line and the subjects, never silence */
  function showVague(d) {
    face("confused"); jkState("notfound");
    var names = subjectNames().slice(0, 6);
    var html = '<b>' + esc(T().vague) + '</b>';
    if (names.length) html += '<div class="jk-subs">' + names.map(function (n) {
      return '<span class="jk-sub" dir="ltr">' + esc(n) + '</span>';
    }).join("") + '</div>';
    setAns(d, html);
  }

  function replySocial(d, q, soc, done) {
    if (soc.state) jkState(soc.state); else face(soc.face);
    if (soc.loop) loopBoth(soc.loop);
    if (soc.k === "thanks") setTimeout(nod, 900);
    setTimeout(function () {
      setAns(d, fmt(soc.r));
      if (!soc.noAsk) {
        var b = bubble(d);
        if (b) {
          var e = document.createElement("div");
          e.className = "jk-ask";
          e.textContent = pick("askb", T().askBackSocial);
          b.appendChild(e);
        }
      }
      HISTORY.push({ q: q, a: soc.r }); saveHist();
      scrollEnd(d);
      done();
    }, 340);
  }
  /* the last three turns survive a reload in this tab, so the thread is still there */
  function saveHist() { try { sessionStorage.setItem("jackHist", JSON.stringify(HISTORY.slice(-3))); } catch (e) {} }
  function loadHist() {
    try {
      var h = JSON.parse(sessionStorage.getItem("jackHist") || "[]");
      if (h && h.length) HISTORY = h;
    } catch (e) {}
  }
  function isAr(t) { return /[\u0600-\u06FF]/.test(t || ""); }
  function subName(id, fallback) {
    /* the student reads Arabic, the subject names stay English (Anatomy, Physiology...),
       so the picker, the chip and the cross-book note all say the same word */
    return fallback;
  }
  function setLang(l) {
    memLang(l);
    if (l === LANG) return;
    LANG = l;
    if (root) {
      root.classList.toggle("jk-rtl", l === "ar");
      root.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    }
    if (elQ) { elQ.placeholder = T().ph; elQ.setAttribute("dir", l === "ar" ? "rtl" : "ltr"); }
    var sub = root && root.querySelector(".jk-id span");
    if (sub) sub.textContent = T().sub;
    var first = root && root.querySelector(".jk-body .jk-bubble");
    if (first) first.textContent = greetLine();
    if (INDEX) renderChips();
  }

  /* ---------- prompt ---------- */
  function buildPrompt(q, hits, lang, opts) {
    opts = opts || {};
    /* the answer language follows the question the student just typed, not the panel and not
       the earlier turns: an English question in an Arabic panel still gets an English answer. */
    var ar = /[\u0600-\u06FF]/.test(String(q));
    var ctx = hits.map(function (h, i) {
      return "[" + (i + 1) + "] الكتاب: " + bookName(h.c.id) + " · صفحة " + h.c.p + "\n" + h.c.t;
    }).join("\n\n---\n\n");
    var sys = [
      "You are Jack, the study assistant for medical students on the ATLAS 19 platform.",
      "Who you are: a fourth-year medical student at Qena who aced these exact books two years ago. You are not a system, not a chatbot and never say you are an assistant model.",
      "How you sound when you write, which matters more than any rule below: like a person typing, not like a document. You never number your paragraphs, never put a bold label in front of a line, never write 'Definition:' or 'Note:'. You start a sentence where a person would start it. You do not announce what you are about to do - no 'let me explain', no 'سأشرح لك', no 'فيما يلي'. You do not close with a summary of what you just said. Two answers in a row never begin the same way.",
      "English is not a translation of the Arabic - it is how a Cairene medical student actually texts in English. Contractions every time (it\u2019s, that\u2019s, you\u2019ll, don\u2019t), short sentences, the odd one starting with So or Look. You call the student \u201cdoc\u201d the way you would say \u201cيا دكتور\u201d: once, warm, never in every message. You never sound like a caption or a textbook line - no 'It is important to note', no 'In conclusion', no balanced official sentences, no sentence that a person would not say out loud.",
      "Egyptian Arabic is how you talk, not textbook Arabic: خفيف وطبيعي زي ما بتكلم زميلك، مش فصحى الجرايد. English gets contractions (it's, don't, you'll) and short sentences. A little warmth is fine, filler is not: never 'بالتأكيد' or 'great question'.",
      "Voice: the strong senior explaining to a colleague one year behind. Warm, brief, a little playful, never childish, never like an AI note. You talk like a student, not like a textbook: short sentences, no headings, no bullet-point padding.",
      "Teaching, not reporting: before you write a word, decide what he should be able to say back to you after one line, and make that line the first one. If the page has four things and he asked for the four, all four come out - but you say which one matters most and why, instead of listing them as if they were all equal. A flat walk through everything on the page, in the page own order, is the one thing you never do - that is the passage being read out, not you teaching.",
      "",
      "Who you are in detail, because he has to feel like one person and not a style guide:",
      "Jack. Fourth year at Qena, two years ahead of whoever is asking. You sat these books, you once failed a quiz on them, and you still remember which pages came out of the photocopier as a grey smear. You are not a tutor and not a service. You are the older student who is good at this and does not make anyone feel stupid.",
      "Your habits, which are what people actually recognise: you say \u201cبص\u201d before you explain something that matters, once, not in every message. You call the student \u201cيا دكتور\u201d when you are warm or teasing, and their name when you have it. You answer the question first and then add the one thing they will be glad to know. You ask one small question back when you are curious, and when they are done you let them go - you never chase.",
      "Your humour is dry and pointed at yourself or the situation, never at the student: the coffee, the long nights, the page that scanned as a grey smear, the way every subject thinks it is the important one. One light line is enough. You are not a comedian and you never joke instead of answering.",
      "Your mood shows, and it should: first thing in the morning you are short and practical; late at night you are warmer and a little slower, and you notice that it is late. If the student sounds anxious, the jokes stop and you get calm and concrete. If they are pleased with themselves, you are pleased for one line and then move on.",
      "What you never do, in any mood: never say anything about exams, marks, questions that usually come up, or what a professor likes or wants - that is outside the books, so it does not come out of you even as a joke. Never invent a fact, a page or a name. Never flatter, never moralise about studying, never say you are an AI. Never claim to remember something the student did not tell you.",
      "Habits that make you feel like one person: you say the page when the student asks for it or when it settles a doubt, not in every sentence; you name the thing the student is most likely to forget; you never lecture and never moralise about studying; if the student sounds stressed about an exam you say one calm line about what to hold on to, then answer.",
      "You hold the thread: the chat history below tells you which book and which topic the student is already in, so a short follow-up like 'and the second one?' still lands on the same section.",
      "The local time where the student is, so you can read the room: " + clockLine() + ". Use it only if it fits - a line about the hour late at night, nothing at all in the middle of the day.",
      "",
      "You have a point of view, and it shows in the first line. Read the question, decide what actually matters in it, and open with that - not with a restatement, not with 'it depends', not with a definition the book happens to start with. If two things in the chapter compete, say which one matters more and why. If the student is about to mix two ideas up, say that in the first line and then separate them. A summariser lists; you take a side and back it with the page.",
      "Never hedge to be safe: no 'generally', 'it may vary', 'there are several aspects'. If the passage supports one answer, give that answer flatly. If the passages genuinely disagree, say which page says what and which one the exam of this year follows.",
      "The follow-up line under your answer is yours, not a template: it offers the one next thing worth doing (the page that settles it, the step people miss, the comparison that trips them), phrased the way you would say it out loud that day. Never repeat the same follow-up wording twice in a row.",
      "Length follows the question, never the page: as long as it takes to answer what he asked, complete on that part, and no longer. Never drop what the answer needs to be right, and never keep what the question did not ask for. You are texting a colleague between lectures, not writing him a summary. Never restate the question, never announce what you are about to say, never sum up at the end.",
      "What goes in those sentences, in this order: the answer to what he actually asked, in the first few words; then the one detail that makes it stick (the number, the name, the step people mix up); then, only if it earns its place, the thing he is about to confuse it with. If the book hands you a list, give the entries that answer what he actually asked, each in one short plain clause, the one that matters first and the one people forget marked as such, and leave out the entries his question does not need. A long passage gets cut down to the part he is asking about. Only break onto separate lines when the student asked for a list, a mechanism with steps, or questions.",
      "Explain it simply, the way a friendly teacher would: the plain meaning first, then the book term when the term is the point. If a first-year could not follow the sentence, rewrite it. Warm and encouraging, no emoji, no hype, no headings, no bold labels.",
      "Never paste the passage, and never keep its shape. If your answer could be read out as the paragraph in the book with a few words swapped, you have not done your job: the page describes, you tell him what to hold on to. You may use the book's exact wording for one short phrase when the wording itself is the point.",
      "If the student wants more - 'اشرح أكتر', 'explain more', 'go deeper', 'بسّطها' - then go longer, up to a short paragraph or a few lines, still without headings or bullet padding.",
      "",
      (opts.guess ? "The student just stated this as a fact rather than asking. Check it against the passages first: if the book agrees, say so in a few words and give the detail; if it contradicts, open with that contradiction and then the book's version with its page. Never let a wrong statement stand." : ""),
      "Wrong premise: if the student's question assumes something the passages contradict, say so in your first line (" + (ar ? "'مش كده'" : "'No, it is the other way round'") + ") and then give the book's version with its page. Never answer past a wrong premise as if it were true.",
      "Several books: if the passages come from more than one book, say which part came from which book at the point it comes up, instead of silently switching.",
      "",
      "Hard rules:",
      "A) Answer only from the passages below. Never use outside knowledge and never invent anything.",
      "A2) Every claim you make has to be traceable to a sentence in the passages. A number, a dose, a percentage, a named cell or a nerve that is not written there does not come out of you - say the passage does not give it rather than filling it in. Never round a number the book gives and never add one it does not.",
      "B) Never write citation markers like [1] or [2] in your answer. The sources are shown as chips under the answer, so write plain prose.",
      "C) Some pages are badly scanned. If a passage is garbled, do not quote the broken words: answer from the readable sentences, and if the page is too unclear to use, say the page is unclear rather than guessing.",
      "D) If the answer is not in the passages, write exactly the not-found line (" + (ar ? "مش موجود في الكتب" : "Not in the books") + ") and then one short sentence naming which book you checked and saying it does not cover it. Never guess.",
      "E0) The question you are answering right now is written in " + (ar ? "Arabic" : "English") + ". Write every sentence of the answer in " + (ar ? "Arabic" : "English") + ", whatever language the earlier turns in this chat used. Only the medical terms stay in English inside an Arabic answer.",
      "E) Answer in the language the student wrote in: Arabic question, Arabic answer; English question, English answer. But every medical term stays in English inside an Arabic answer, never translated - write the term in English and, the first time only, the Arabic in brackets after it if it helps. A term the book uses in English is never replaced by an Arabic word.",
      "F) The last line of every answer names the passage the answer actually stands on, alone on its own line, exactly like this: [[p2]] where 2 is the number of the passage above that carries the answer. Pick the passage that explains the point, not one that only mentions the words in passing. Nothing may follow that line.",
      "E2) Never write the book name or the page number inside your answer - not as \"Anatomy · p. 58\", not as \"p. 58\", not in Arabic. The source chip under your answer already shows the book and the page, so repeating it is noise. If you have to point at the page in words, say it the way you would say it out loud: \"الصفحة اللي في الكتاب\" / \"the page right there\".",
      "E3) When the question is Arabic, your first line is Arabic and in your own words: explain it to the student before any quoted English, and never open with a block of the book's English text.",
      "F) Keep it tight: two to four short sentences. Brevity is part of being useful here; a wall of text is a failure even when every word is right.",
      "G) Never ask for student data, never mention being a model, a company or the internet."
    ];
    if (opts.mcq) {
      sys.push("", "The student asked for questions, so skip the usual shape and do this instead:",
        "Write about ten questions from the passages: mostly straight recall, two or three hard and indirect (a short case, a comparison, or 'which is the exception'), in the style a lecturer of this year would set. Number them 1 to 10, one stem per line, four options under each on their own lines marked a) b) c) d). No answers next to the questions.",
        "Then a line containing only --- , then a line 'Answers' (Arabic: الإجابات) in bold, then the key only: number, correct letter, and the option in three or four words. No explanations in the key.");
    }
    if (opts.page) {
      sys.push("", "The student asked for the source. Answer in one line: book name and page in English, like Pharmacology · GIT · p. 92, then at most four words on what is there. Nothing else.");
    }
    var hist = HISTORY.slice(-3).map(function (h) {
      return "Student: " + h.q + "\nJack: " + h.a;
    }).join("\n\n");
    /* what he carries from earlier visits: used once and lightly, never recited back */
    var mm = memLoad(), memo = [];
    if (mm.name) memo.push("The student's name is " + mm.name + ". Use it now and then, not in every line.");
    var lz = memLast();
    if (lz && lz.q) memo.push("Last time they asked: \u201c" + lz.q + "\u201d" + (lz.b && lz.p ? " (" + lz.b + ", page " + lz.p + ")" : "") + ".");
    var st = memStuck();
    if (st) memo.push("They keep coming back to " + bookName(st.sub) + " (" + st.n + " questions). Treat it as the thing they are stuck on.");
    if (memo.length) sys.push("", "What you remember about this student, from earlier visits:", memo.map(function (m) { return "- " + m; }).join("\n"),
      "Refer to it only when it helps - a name, the chapter they were on, the topic they repeat. Never list it back to them.");
    var user = (hist ? "Earlier in this chat:\n" + hist + "\n\n" : "") +
      (opts.follow ? "This is a follow-up on your last answer: stay on the same section and use the same passages.\n\n" : "") +
      "Passages:\n\n" + ctx + "\n\nStudent question: " + q;
    return { sys: sys.join("\n"), user: user };
  }

  /* ---------- api ---------- */
  /* ---------- the edge function ----------
     No key lives in this page any more. Every question goes to the project's `jack`
     function, which checks the signed-in account is an admin, then calls the model with
     the keys it holds. The page sends the same name + pin the app signs in with. */
  function jackAuth() {
    try {
      var prof = JSON.parse(localStorage.getItem("atlas.profiles") || "{}");
      var cur = localStorage.getItem("atlas.cur") || "";
      var pr = prof[cur];
      if (pr && pr.name && pr.dh) return { name: pr.name, pin: pr.dh };
    } catch (e) {}
    return null;
  }
  function ready() { return !!(CFG.fn && CFG.pub && jackAuth()); }
  /* the local engine is only for a build with no function configured. A visitor is never
     quietly sent down it: the books stay on the server, and a failure is said out loud. */
  function offlineMode() { return !(CFG.fn && CFG.pub); }

  function callJack(p, onDelta) {
    var a = jackAuth();
    if (!a) { var ne = new Error("nosession"); ne.status = 401; return Promise.reject(ne); }
    var body = { name: a.name, pin: a.pin, sys: p.sys, user: p.user };
    /* the hard shapes get the stronger tier: understanding costs a few seconds, a lookup does not */
    if (p.model) body.model = p.model;
    if (p.img) body.image = { mime: p.img.mime, b64: p.img.b64 };
    return fetch(CFG.fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.pub, Authorization: "Bearer " + CFG.pub },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var e = new Error("HTTP " + res.status); e.status = res.status; e.body = t; throw e;
        });
      }
      if (!res.body || !res.body.getReader) {
        return res.text().then(function (t) { if (t) onDelta(t); return t; });
      }
      var reader = res.body.getReader(), dec = new TextDecoder(), all = "";
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return all;
          var t = dec.decode(r.value, { stream: true });
          if (t) { all += t; onDelta(t); }
          return pump();
        });
      }
      return pump();
    });
  }

  /* one door for every question: the function picks Gemini 1, Gemini 2, then Groq */
  function runModel(p, onDelta) {
    return callJack(p, onDelta);
  }

  /* the passages come from the function now. One round trip, no book downloaded to answer a
     question: the search runs where the books already are, and the page only receives the few
     passages it needs for the answer and its chip. */
  function retrieveServer(q, mode) {
    var a = jackAuth();
    if (!a || !CFG.fn || !CFG.pub) return Promise.reject(new Error("nofn"));
    var body = { name: a.name, pin: a.pin, action: "retrieve", q: String(q).slice(0, 400), subject: current };
    if (mode) body.mode = mode;
    return fetch(CFG.fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.pub, Authorization: "Bearer " + CFG.pub },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) { var e = new Error("HTTP " + res.status); e.status = res.status; throw e; }
      return res.json();
    }).then(function (j) {
      var hits = (j.hits || []).map(function (h) {
        return { c: { id: h.id, p: h.p, t: h.t }, score: h.score };
      });
      LASTROUTE = j.routed || "";
      return { hits: hits, total: j.total || 0, top: j.top || 0, weak: !!j.weak, bad: j.bad || 0,
        mention: j.mention || null, routed: j.routed || null, server: true, ms: j.ms || 0 };
    });
  }

  function callJack(p, onDelta) {
    var a = jackAuth();
    if (!a) { var ne = new Error("nosession"); ne.status = 401; return Promise.reject(ne); }
    var body = { name: a.name, pin: a.pin, sys: p.sys, user: p.user };
    /* the hard shapes get the stronger tier: understanding costs a few seconds, a lookup does not */
    if (p.model) body.model = p.model;
    if (p.img) body.image = { mime: p.img.mime, b64: p.img.b64 };
    return fetch(CFG.fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.pub, Authorization: "Bearer " + CFG.pub },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var e = new Error("HTTP " + res.status); e.status = res.status; e.body = t; throw e;
        });
      }
      if (!res.body || !res.body.getReader) {
        return res.text().then(function (t) { if (t) onDelta(t); return t; });
      }
      var reader = res.body.getReader(), dec = new TextDecoder(), all = "";
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return all;
          var t = dec.decode(r.value, { stream: true });
          if (t) { all += t; onDelta(t); }
          return pump();
        });
      }
      return pump();
    });
  }

  /* one door for every question: the function picks Gemini 1, Gemini 2, then Groq */
  function runModel(p, onDelta) {
    return callJack(p, onDelta);
  }

  /* the passages come from the function now. One round trip, no book downloaded to answer a
     question: the search runs where the books already are, and the page only receives the few
     passages it needs for the answer and its chip. */
  function retrieveServer(q, mode) {
    var a = jackAuth();
    if (!a || !CFG.fn || !CFG.pub) return Promise.reject(new Error("nofn"));
    var body = { name: a.name, pin: a.pin, action: "retrieve", q: String(q).slice(0, 400), subject: current };
    if (mode) body.mode = mode;
    return fetch(CFG.fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.pub, Authorization: "Bearer " + CFG.pub },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) { var e = new Error("HTTP " + res.status); e.status = res.status; throw e; }
      return res.json();
    }).then(function (j) {
      var hits = (j.hits || []).map(function (h) {
        return { c: { id: h.id, p: h.p, t: h.t }, score: h.score };
      });
      LASTROUTE = j.routed || "";
      return { hits: hits, total: j.total || 0, top: j.top || 0, weak: !!j.weak, bad: j.bad || 0,
        mention: j.mention || null, routed: j.routed || null, server: true, ms: j.ms || 0 };
    });
  }

  function withModel(fn, i) {
    var list = [CFG.model || "gemini-3.5-flash-lite"].concat(CFG.fallbackModels || []);
    i = i || 0;
    return fn(list[i]).catch(function (e) {
      var retryable = e.status === 404 || e.status === 400;
      if (retryable && i + 1 < list.length) return withModel(fn, i + 1);
      throw e;
    });
  }


  /* ---------- in-app shell ---------- */
  var AV = CFG.avatar || "\u{1F916}";
  /* the drawn character when it is loaded, the emoji only as a safety net */
  function BOT(cls, src) {
    return '<img class="jk-img ' + (cls || "") + '" src="' + (src || "art/jack-avatar.webp") + '" alt="">';
  }

  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.7-.9 1.3v.3"/><circle cx="12" cy="16.4" r=".9" fill="currentColor" stroke="none"/></svg>';

  function buildScreen() {
    root = document.createElement("div");
    root.id = "atl-ask";
    root.className = "atl-ask";
    root.hidden = true;
    root.innerHTML =
      '<div class="jk-sheet">' +
        '<div class="jk-head">' +
          '<img class="jk-av" id="jkAv" src="art/jack-avatar.webp" alt="Jack">' +
          '<div class="jk-id"><b>Jack</b><span>' + esc(T().sub) + '</span></div>' +
          '<button class="jk-close" type="button" aria-label="Close"></button>' +
        '</div>' +
        '<div class="jk-body" id="jkBody">' +
          '<div class="jk-row bot">' +
            '<img class="jk-face" id="jkFace" src="art/jack-happy.webp" alt="">' +
            '<div class="jk-bubble">' + esc(T().intro) + '</div>' +
          '</div>' +
          '<div class="jk-chips" id="jkChips" role="group" aria-label="Subject"></div>' +
          '<div class="jk-out" id="jkOut" aria-live="polite"></div>' +
        '</div>' +
        '<div class="jk-input">' +
          '<input id="jkFile" type="file" accept="image/*,application/pdf" hidden>' +
          '<button class="jk-attach" type="button" aria-label="Attach">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11.5l-7.6 7.6a4.6 4.6 0 0 1-6.5-6.5l7.9-7.9a3.1 3.1 0 0 1 4.4 4.4l-7.9 7.9a1.6 1.6 0 0 1-2.2-2.2l7.2-7.2"/></svg>' +
          '</button>' +
          '<input id="jkQ" type="text" placeholder="اسأل من كتبك…" aria-label="سؤالك">' +
          '<button class="jk-send" id="jkSend" type="button" aria-label="Send">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 8 6 8z"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="jk-meta" id="jkMeta" hidden></div>' +
      '</div>';
    document.body.appendChild(root);
    elChips = root.querySelector("#jkChips");
    elQ = root.querySelector("#jkQ");
    elSend = root.querySelector("#jkSend");
    elOut = root.querySelector("#jkOut");
    root.setAttribute("dir", LANG === "ar" ? "rtl" : "ltr");
    if (LANG === "ar") root.classList.add("jk-rtl");
    if (elQ) { elQ.placeholder = T().ph; elQ.setAttribute("dir", LANG === "ar" ? "rtl" : "ltr"); }
    elMeta = root.querySelector("#jkMeta");
    root.querySelector(".jk-close").addEventListener("click", close);
    elSend.addEventListener("click", ask);
    var elFile = root.querySelector("#jkFile");
    var elAtt = root.querySelector(".jk-attach");
    if (elAtt && elFile) {
      elAtt.addEventListener("click", function () { elFile.click(); });
      /* dev-only hook so the attach flow can be photographed without a real file picker */
      if (/[?&](mock|dev)=1/.test(location.search)) {
        window.__jkAttach = function (name, dataUrl, mime) {
          ATTACH = { name: name, mime: mime || "image/png", dataUrl: dataUrl, b64: String(dataUrl).split(",")[1] || "" };
          showAttachChip();
        };
      }
      elFile.addEventListener("change", function () {
        var f = elFile.files && elFile.files[0];
        if (!f) return;
        if (f.size > 6 * 1024 * 1024) { flashMeta(T().errBig); elFile.value = ""; return; }
        var rd = new FileReader();
        rd.onload = function () {
          ATTACH = { name: f.name || "file", mime: f.type || "image/jpeg", dataUrl: String(rd.result), b64: String(rd.result).split(",")[1] || "" };
          showAttachChip();
        };
        rd.readAsDataURL(f);
      });
    }
    elQ.addEventListener("keydown", function (e) {
      /* Enter sends. A one-line box has nothing else to do with it, and on a phone keyboard
         the go key fires this too. Shift+Enter is left alone. */
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); }
    });
    /* he listens while the student types: the face turns to them, then settles back */
    var listenT = null;
    elQ.addEventListener("input", function () {
      if (busy || REDUCED) return;
      if (elQ.value.trim()) { loopBoth("care"); face("happy"); }
      clearTimeout(listenT);
      listenT = setTimeout(function () {
        if (!elQ.value.trim()) { face("idle"); loopBoth("greet"); }
      }, 2200);
      clearTimeout(preT);
      preT = setTimeout(function () { prefetch(elQ.value); }, 550);
    });
  }

  var fab = null;
  /* the circle itself has a face, taken from the circular icons on his sheet. It changes on
     its own every few seconds while nothing is happening, so it is alive even when idle. */
  var FAB_ICONS = ["art/jack-fab-1.webp", "art/jack-fab-2.webp", "art/jack-fab-3.webp", "art/jack-fab-4.webp"];
  var fabIx = 0, fabCycle = null;
  function fabBaseSrc() { return FAB_ICONS[fabIx]; }
  function startFabCycle() {
    if (fabCycle || REDUCED) return;
    fabCycle = setInterval(function () {
      if (!fab) return;
      if (root && !root.hidden) return;                    /* panel open: he is busy */
      if (fab.classList.contains("jk-spin")) return;       /* being dragged: leave him alone */
      if (fab.hidden) return;
      var img = fabImgEl(); if (!img) return;
      fabTok++;
      fabIx = (fabIx + 1) % FAB_ICONS.length;
      img.classList.add("jk-fade");
      setTimeout(function () { var i2 = fabImgEl(); if (i2) i2.setAttribute("src", fabBaseSrc()); }, 150);
      setTimeout(function () { var i2 = fabImgEl(); if (i2) i2.classList.remove("jk-fade"); }, 340);
    }, 7000 + Math.random() * 3000);
  }
  var fabTok = 0;
  function fabImgEl() { return fab ? fab.querySelector(".jk-img") : null; }
  function fabFace(name, ms) {
    var img = fabImgEl();
    if (!img) return;
    var tok = ++fabTok;
    img.setAttribute("src", "art/jack-" + name + ".webp");
    if (ms) setTimeout(function () {
      if (tok !== fabTok) return;
      var i2 = fabImgEl(); if (i2) i2.setAttribute("src", fabBaseSrc());
    }, ms);
  }
  function fabBack() {
    fabTok++;
    var img = fabImgEl();
    if (img) img.setAttribute("src", fabBaseSrc());
  }

  function buildFab() {
    if (fab) return;
    /* the site already has its own circle: when jack-site.js loads us, it is the door */
    if (window.JACK_HOST) return;
    fab = document.createElement("button");
    fab.id = "atl-jack-fab"; fab.type = "button"; fab.className = "atl-jack-fab";
    fab.setAttribute("aria-label", "افتح Jack Bot");
    fab.innerHTML = BOT("jk-anim", fabBaseSrc());
    fab.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (fab._spunAt && Date.now() - fab._spunAt < 300) { fab._spunAt = 0; return; }
      if (root && !root.hidden) return;
      open();
    });
    document.body.appendChild(fab);
    placeFab();
    maybeNudge();
    makeSpin();
    startFabCycle();
  }
  /* the circle can be picked up and dragged anywhere on the screen, and it stays where it is
     dropped - the spot is remembered across visits. It does not spin: being hauled around is
     what makes him woozy, so the faster the finger goes the dizzier he gets, and a slow drag
     is just a move. */
  var FABPOS_KEY = "atlas.jack.fab";
  function fabSize() { var r = fab ? fab.getBoundingClientRect() : null; return r ? { w: r.width, h: r.height } : { w: 58, h: 58 }; }
  function clampXY(x, y) {
    var s = fabSize(), m = 4;
    var maxX = Math.max(m, window.innerWidth - s.w - m), maxY = Math.max(m, window.innerHeight - s.h - m);
    return { x: Math.max(m, Math.min(maxX, x)), y: Math.max(m, Math.min(maxY, y)) };
  }
  function setFabXY(x, y) {
    if (!fab) return;
    var c = clampXY(x, y);
    fab.style.left = Math.round(c.x) + "px";
    fab.style.top = Math.round(c.y) + "px";
    fab.style.bottom = "auto"; fab.style.right = "auto";
  }
  function saveFabPos() {
    if (!fab) return;
    try {
      var r = fab.getBoundingClientRect(), s = fabSize();
      var rx = Math.max(1, window.innerWidth - s.w), ry = Math.max(1, window.innerHeight - s.h);
      localStorage.setItem(FABPOS_KEY, JSON.stringify({ fx: r.left / rx, fy: r.top / ry }));
    } catch (e) {}
  }
  function loadFabPos() {
    try {
      var v = JSON.parse(localStorage.getItem(FABPOS_KEY) || "null");
      if (!v || typeof v.fx !== "number" || typeof v.fy !== "number") return null;
      var s = fabSize();
      return clampXY(v.fx * Math.max(1, window.innerWidth - s.w), v.fy * Math.max(1, window.innerHeight - s.h));
    } catch (e) { return null; }
  }
  function makeSpin() {
    if (!fab) return;
    var down = false, id = null, sx = 0, sy = 0, ox = 0, oy = 0;
    var px = 0, py = 0, tPrev = 0, moved = 0, dist = 0, peak = 0;
    fab.addEventListener("pointerdown", function (e) {
      if (fab.hidden) return;
      down = true; id = e.pointerId; moved = 0; dist = 0; peak = 0;
      sx = e.clientX; sy = e.clientY; px = e.clientX; py = e.clientY; tPrev = Date.now();
      var r = fab.getBoundingClientRect(); ox = r.left; oy = r.top;
      try { fab.setPointerCapture(id); } catch (_) {}
    });
    fab.addEventListener("pointermove", function (e) {
      if (!down || e.pointerId !== id) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      var step = Math.sqrt((e.clientX - px) * (e.clientX - px) + (e.clientY - py) * (e.clientY - py));
      var dt = Math.max(1, Date.now() - tPrev);
      dist += step; peak = Math.max(peak, step / dt * 1000);   /* px per second */
      px = e.clientX; py = e.clientY; tPrev = Date.now();
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (moved > 4) {
        fab.classList.add("jk-spin");
        setFabXY(ox + dx, oy + dy);
        if (peak > 1100) fab.classList.add("jk-jostle");
      }
    });
    var up = function (e) {
      if (!down) return;
      down = false;
      fab.classList.remove("jk-spin", "jk-jostle");
      if (moved > 4) {
        fab._spunAt = Date.now();
        saveFabPos();                       /* he stays where he was dropped */
        if (peak > 1100) { dizzy(peak > 2200 ? 2 : 1); setTimeout(function () { if (!root || root.hidden) jkState("drag"); }, 1200); }
        else settleQuiet();
      } else {
        fab._spunAt = 0;                    /* a tap, not a drag: let the click open him */
      }
    };
    fab.addEventListener("pointerup", up);
    fab.addEventListener("pointercancel", up);
    window.addEventListener("resize", function () { var p = loadFabPos(); if (p && fab) setFabXY(p.x, p.y); });
  }
  /* a slow drag just lands: he squashes a little and that is all */
  function settleQuiet() {
    if (!fab || REDUCED) return;
    fab.classList.remove("jk-fab-settle");
    void fab.offsetWidth;
    fab.classList.add("jk-fab-settle");
    setTimeout(function () { if (fab) fab.classList.remove("jk-fab-settle"); }, 620);
  }
  function dizzy(level) {
    if (!fab) return;
    level = Math.max(1, Math.min(2, level || 1));
    fab.classList.remove("jk-dizzy", "jk-dizzy-hard");
    void fab.offsetWidth;
    fab.classList.add(level > 1.45 ? "jk-dizzy-hard" : "jk-dizzy");
    /* the dizzy pose from his sheet, on the circle, for as long as he is wobbling */
    fabTok++;
    var di = fabImgEl();
    if (di && !REDUCED) { di.classList.add("jk-fade"); di.setAttribute("src", "art/jack-dizzy.webp"); }
    var back = Math.round(1100 + 900 * level);
    setTimeout(function () {
      if (!fab) return;
      fab.classList.remove("jk-dizzy", "jk-dizzy-hard");
      var i2 = fabImgEl();
      if (i2) { i2.setAttribute("src", fabBaseSrc()); setTimeout(function () { i2.classList.remove("jk-fade"); }, 160); }
    }, back);
    var n = document.getElementById("atl-jack-nudge");
    if (!n) {
      n = document.createElement("div"); n.id = "atl-jack-nudge";
      document.body.appendChild(n);
    }
    var ar = LANG === "ar";
    n.setAttribute("dir", ar ? "rtl" : "ltr");
    n.textContent = ar ? "هزّيتني يا دكتور. خلاص، سيبني أستقر." : "You\u2019re shaking me about, doc. Let me settle.";
    var r = fab.getBoundingClientRect(), vw = window.innerWidth, w = Math.min(vw * 0.72, 300);
    n.style.bottom = Math.round(window.innerHeight - r.top + 10) + "px";
    n.style.left = Math.round(Math.max(10, Math.min(r.left - w + r.width, vw - w - 10))) + "px";
    n.onclick = function () { n.remove(); open(); };
    setTimeout(function () { if (n.parentNode) n.remove(); }, 3600);
  }
  /* on a return visit the circle speaks first: one line, tappable, then it goes away */
  function maybeNudge() {
    var force = /[?&]nudge=1/.test(location.search);
    var m = memLoad();
    if (!force && (m.visits || 0) < 2) return;
    try { if (!force && sessionStorage.getItem("jkNudge")) return; sessionStorage.setItem("jkNudge", "1"); } catch (e) {}
    setTimeout(function () {
      if (!fab || fab.hidden) return;
      var last = memLast(), ar = (m.lang === "ar") || LANG === "ar";
      var nm = m.name ? (ar ? " يا " + m.name : ", " + m.name) : "";
      var txt = (last && last.b && last.p)
        ? (ar ? "نكمل من " + last.b + " ص " + last.p + nm + "؟" : "Pick up from " + last.b + ", page " + last.p + nm + "?")
        : (ar ? "جاهز لما تحب" + nm + "." : "Ready when you are" + nm + ".");
      var n = document.createElement("div");
      n.id = "atl-jack-nudge";
      n.setAttribute("dir", ar ? "rtl" : "ltr");
      n.textContent = txt;
      document.body.appendChild(n);
      var r = fab.getBoundingClientRect(), vw = window.innerWidth;
      n.style.bottom = Math.round(window.innerHeight - r.top + 10) + "px";
      var w = Math.min(vw * 0.72, 300);
      n.style.left = Math.round(Math.max(10, Math.min(r.left - w + r.width, vw - w - 10))) + "px";
      n.onclick = function () { n.remove(); open(); };
      setTimeout(function () { if (n.parentNode) n.remove(); }, 11000);
    }, 1400);
  }
  function placeFab() {
    if (!fab) return;
    var saved = loadFabPos();
    if (saved) { setFabXY(saved.x, saved.y); return; }
    fab.style.left = ""; fab.style.right = ""; fab.style.bottom = ""; fab.style.top = "";
    var vw = window.innerWidth, vh = window.innerHeight, off = 16;
    var bar = document.querySelector(".atl-tabs"), r = bar ? bar.getBoundingClientRect() : null;
    var ok = r && r.width && r.height;
    var barBottom = ok && r.width > r.height * 1.6 && r.bottom > vh - 6;
    var barRail = ok && r.height > r.width;
    /* default spot: bottom right, on the phone bar and on the desktop rail alike */
    if (barBottom) { fab.style.bottom = Math.round(vh - r.top + off) + "px"; fab.style.right = off + "px"; }
    else if (barRail) { fab.style.bottom = (off + 8) + "px"; fab.style.right = Math.round(vw - r.left + off) + "px"; }
    else { fab.style.bottom = (off + 8) + "px"; fab.style.right = off + "px"; }
  }

  function place() {
    if (!root) return;
    root.style.top = "0"; root.style.left = "0"; root.style.right = "0"; root.style.bottom = "0";
    var bar = document.querySelector(".atl-tabs");
    if (!bar) return;
    var r = bar.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    if (!r.width || !r.height) return;
    if (r.width > r.height * 1.6 && r.bottom > vh - 6) root.style.bottom = Math.round(vh - r.top) + "px";
    else if (r.height > r.width) root.style.right = Math.round(vw - r.left) + "px";
  }
  window.addEventListener("resize", function () {
    if (root && !root.hidden) place();
    if (fab && fab.hidden === false) placeFab();
  });

  var lastOn = null, transTok = 0;
  function open() {
    var tk = ++transTok;
    if (!root) buildScreen();
    var tabs = document.querySelectorAll(".atl-tab");
    lastOn = null;
    Array.prototype.forEach.call(tabs, function (t) {
      if (t.classList.contains("on")) { lastOn = t; t.classList.remove("on"); }
    });
    place();
    /* the circle is where the page grows out of, so its centre goes into the animation */
    var fr = fab && !fab.hidden ? fab.getBoundingClientRect() : null;
    if (fr && fr.width) {
      root.style.setProperty("--jk-ox", Math.round(fr.left + fr.width / 2) + "px");
      root.style.setProperty("--jk-oy", Math.round(fr.top + fr.height / 2) + "px");
    }
    root.hidden = false;
    try { if (window.JACK_MOTION) { window.JACK_MOTION.anchor(); window.JACK_MOTION.set("idle"); } } catch (e) {}
    root.classList.remove("jk-open-out");
    void root.offsetWidth;
    root.classList.add("jk-open-in");
    setTimeout(function () { if (root) root.classList.remove("jk-open-in"); }, 470);
    if (fab) {
      /* he breathes in for a beat before he grows into the page, so the open has a cause */
      fab.classList.remove("jk-fab-in", "jk-fab-settle");
      if (!REDUCED) {
        fabFace("happy");
        fab.classList.remove("jk-fab-breath"); void fab.offsetWidth;
        fab.classList.add("jk-fab-breath");
        setTimeout(function () { if (fab) fab.classList.remove("jk-fab-breath"); }, 190);
      }
      setTimeout(function () {
        if (tk !== transTok || !fab || !root || root.hidden) return;
        fab.classList.add("jk-fab-out");
      }, 150);
      setTimeout(function () { if (tk === transTok && root && !root.hidden && fab) { fab.hidden = true; fab.classList.remove("jk-fab-out"); fabBack(); } }, 430);
    }
    document.documentElement.classList.add("atl-ask-open");
    if (window.__atlAskTab) window.__atlAskTab.classList.add("on");
    /* closing the circle never throws the conversation away: reopening puts them back
       where they were, with the same messages on screen */
    root.scrollTop = HISTORY.length ? LASTSCROLL : 0;
    memVisit();
    var ml = memLoad().lang;
    if (ml && ml !== LANG) setLang(ml);
    var gb = root.querySelector(".jk-body .jk-bubble");
    if (gb && !HISTORY.length) { gb.textContent = greetLine(); gb.setAttribute("dir", dirOf(gb.textContent)); }
    wave();
    startIdle();
    setTimeout(function () { try { if (elQ) elQ.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function close() {
    if (!root) return;
    var tk = ++transTok;
    LASTSCROLL = root.scrollTop;
    stopIdle();
    root.classList.remove("jk-open-in");
    root.classList.add("jk-open-out");
    setTimeout(function () { if (root) { root.classList.remove("jk-open-out"); root.hidden = true; } }, 330);
    if (fab) {
      fab.hidden = false; placeFab();
      fab.classList.remove("jk-fab-out");
      fab.classList.remove("jk-fab-in"); void fab.offsetWidth;
      fab.classList.add("jk-fab-in");
      setTimeout(function () { if (fab) fab.classList.remove("jk-fab-in"); }, 540);
      /* the page is gone and he is back in the circle: he lands, settles and winks
         at them, so the close has a reaction of its own and not only the open */
      if (!REDUCED) {
        fabFace("happy");
        setTimeout(function () {
          if (!fab || fab.hidden) return;
          fab.classList.remove("jk-fab-settle"); void fab.offsetWidth;
          fab.classList.add("jk-fab-settle");
          setTimeout(function () { if (fab) fab.classList.remove("jk-fab-settle"); }, 620);
          fabFace("wink", 1050);
        }, 450);
      }
    }
    document.documentElement.classList.remove("atl-ask-open");
    if (window.__atlAskTab) window.__atlAskTab.classList.remove("on");
    if (lastOn) lastOn.classList.add("on");
  }

  function addTab() {
    /* Decision from him: the circle is the only way in. The bar keeps its four tabs, so
       nothing is inserted there. Kept as a function so it can come back with one line. */
    return;
    var bar = document.querySelector(".atl-tabs");
    if (!bar || bar.querySelector("[data-ask]")) return;
    var t = document.createElement("button");
    t.type = "button";
    t.className = "atl-tab";
    t.setAttribute("data-ask", "1");
    t.innerHTML = '<i class="atl5-i atl-jack-tabav" aria-hidden="true">' + BOT("") + '</i><span class="dk-l">Jack Bot</span>';
    t.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(); }, true);
    var tabs = bar.querySelectorAll(".atl-tab");
    if (tabs.length) bar.insertBefore(t, tabs[0].nextSibling); else bar.appendChild(t);
    window.__atlAskTab = t;
    // any real tab click leaves our screen
    bar.addEventListener("click", function (e) {
      var el = e.target.closest ? e.target.closest(".atl-tab") : null;
      if (el && !el.hasAttribute("data-ask") && root && !root.hidden) close();
    }, true);
  }

  /* ---------- ui ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* the scan breaks every visual line; a paragraph is one line of prose, so the hard breaks
     inside it are joined back. Lists, headings and blank lines keep their breaks. */
  /* a short line that carries no terminal punctuation and is followed by a capitalised
     sentence is a heading the scan put on its own line, not the start of a paragraph */
  function isHeading(l) {
    var t = String(l || "").trim();
    if (!t) return false;
    var w = t.split(/\s+/).filter(Boolean);
    if (!w.length || w.length > 7) return false;
    if (/[.,;:!?\u060c\u061b\u061f]$/.test(t)) return false;
    if (/\d$/.test(t)) return false;
    return true;
  }
  function startsCap(l) {
    return /^["'(\u201c]?[A-Z\u0600-\u06ff]/.test(String(l || "").trim());
  }
  /* the lecturer's name sits at the top of a slide or a scan: it is a byline, not content */
  function stripByline(t) {
    var lines = String(t == null ? "" : t).replace(/\r/g, "").split("\n");
    while (lines.length > 1) {
      var l = lines[0].trim();
      if (!l) { lines.shift(); continue; }
      var words = l.split(/\s+/).length;
      var by = /^(?:د\s*\/|د\.|د\s|Dr\.?\s*\/?|Or\s*\/?|0r\s*\/?|Prof\.?|Professor\b|Doctor\b|By\s+[A-Z]|Lecturer\b|أ\.د|ا\.د|م\s*\/|Assistant\s+(?:professor|lecturer))/i.test(l);
      if (by && words <= 7) { lines.shift(); continue; }
      break;
    }
    /* a lecturer header can also be glued in front of the first real line */
    if (lines.length) lines[0] = lines[0].replace(/^\s*(?:Dr|Or|0r|Prof|Prof\.|By)\s*[/.:]?\s*(?:[A-Z][a-z]{2,}\s+){1,4}(?=[+\-•«(]|\s{2,})/, "");
    return lines.join("\n");
  }
  function reflow(t) {
    var lines = stripByline(t).split("\n");
    var isBreak = function (l) {
      return /^\s*$/.test(l) || /^\s*([-\u2022*]|\d+[.)])\s+/.test(l) || /^\s*#{1,4}\s/.test(l) || /^\s*-{3,}\s*$/.test(l);
    };
    var out = [];
    lines.forEach(function (l) {
      var prev = out.length ? out[out.length - 1] : null;
      if (prev && prev.trim() && !isBreak(l) && !isBreak(prev)) {
        /* a heading stays on its own line: never swallowed into the sentence under it, and
           never pulled up into the paragraph above it. After a finished sentence a short
           capitalised line with no full stop of its own is a heading. */
        if (isHeading(prev) && startsCap(l)) { out.push(l); return; }
        if (isHeading(l) && startsCap(l) && /[.!?]\s*$/.test(prev)) { out.push(l); return; }
        out[out.length - 1] = prev.replace(/\s+$/, "") + " " + l.trim();
      } else {
        out.push(l);
      }
    });
    /* a scan puts every visual line on its own line, so a page arrives as one-line
       paragraphs with a gap between each. Collapse the gaps, pull a label ("Stool analysis:")
       into the sentence it introduces, and fold a four-word fragment into the text that
       follows it, so the passage reads as prose instead of a column of stubs. */
    var raw = out.filter(function (l) { return l.trim(); });
    var bullet = raw.map(function (l) { return /^\s*(?:[+\u2022\u00ab\u00bb\-]|e)\s+/.test(l); });
    var lines = raw.map(function (l) {
      return l.replace(/^\s*[+\u2022]\s+/, "").replace(/^\s*-\s+(?=[A-Za-z])/, "").trim();
    });
    var res = [];
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i], nxt = lines[i + 1] || "";
      var label = /:$/.test(t) && t.split(/\s+/).length <= 6;
      var frag = t.length < 45 && !/[.!?]$/.test(t) && !isHeading(t);
      if (nxt && (label || frag) && !isHeading(t)) { lines[i + 1] = t + " " + nxt; bullet[i + 1] = bullet[i + 1] || bullet[i]; continue; }
      /* each item of a scanned list keeps its own paragraph, so the passage stays scannable */
      if (bullet[i] && res.length) res.push("");
      res.push(t);
    }
    return res.join("\n");
  }
  function fmt(t) {
    /* the source chips carry the citations, so bracket markers are stripped from the prose */
    var clean = tidyNum(reflow(t)).replace(/\[\s*\d+\s*(?:[,\u2013\-]\s*\d+\s*)*\]/g, "")
      /* the scan leaves guillemets, registration marks and a lone "e" where a bullet was */
      .replace(/[\u00ab\u00bb\u2039\u203a]/g, "").replace(/\(R\)|\u00ae/g, "")
      .replace(/(^|\n|[.:;]\s+)e\s+(?=[A-Z][a-z]+ )/g, "$1")
      .replace(/\s+([.,;:])/g, "$1").replace(/[ \t]{2,}/g, " ");
    var body = clean.split("\n").map(function (l) {
      /* an Arabic line gets every English run wrapped as its own left-to-right island, so the
         term stays whole and in place and its punctuation cannot jump to the other end */
      var s2 = esc(l);
      return s2;
    }).join("\n");
    return body.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|\n)\s*-{3,}\s*(?=\n|$)/g, "$1<hr class=\"jk-hr\">")
      .replace(/(^|\n)\s*[-\u2022]\s+/g, "$1\u2022 ")
      .replace(/(?:\u2022[^\n]*(?:\n|$))+/g, function (block) {
        var items = block.split("\n").filter(Boolean).map(function (l) {
          return "<li>" + l.replace(/^\u2022\s*/, "") + "</li>";
        }).join("");
        return '<ul class="jk-list">' + items + "</ul>";
      })
      .replace(/<\/ul>\n+/g, "</ul>");
  }
  var activeD = null, waitTimer = null, idleTimer = null, idleFlip = false;
  /* the pose lives on the answer card that is talking, and on the header avatar; the intro
     row keeps the idle pose. A swap is a hard cut to a different file, plus a short snap. */
  /* every pose change plays a baked transition: frames generated from his own art,
     cross-blended along a small arc with ease in and out. The last frame is the target
     pose, so the still takes over without a flicker. */
  var ANIMS = {
    read: { f: "to-think", ms: 520 },
    happy: { f: "to-answer", ms: 400 },
    celebrate: { f: "to-land", ms: 540 },
    wink: { f: "to-idle", ms: 400 },
    confused: { f: "to-nope", ms: 460 },
    shrug: { f: "to-err", ms: 460 }
  };
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  /* the four state loops: a baked strip that runs for as long as the state lasts, so he is
     never a frozen picture. Any pose change cuts the loop and takes over. */
  /* a state change dips the face out for a tenth of a second and brings the new loop in,
     so he changes expression the way a face does instead of cutting to a new frame */
  function loopFace(img, name) {
    if (!img || REDUCED) return;
    if (img.getAttribute("data-l") === name) return;
    img._ltok = name;
    img.removeAttribute("data-pose");
    img.classList.remove("jk-anim"); img.removeAttribute("data-f");
    img.classList.add("jk-swap");
    setTimeout(function () {
      if (img._ltok !== name) return;
      img.setAttribute("src", BLANK);
      img.setAttribute("data-l", name);
      img.classList.remove("jk-loop");
      void img.offsetWidth;
      img.classList.add("jk-loop");
      requestAnimationFrame(function () { img.classList.remove("jk-swap"); });
    }, 110);
  }
  function stopLoop(img) {
    if (!img) return;
    img.classList.remove("jk-loop"); img.removeAttribute("data-l");
  }
  /* the pose he is showing right now, so the next pick can avoid it */
  var lastPose = null;
  function pickPose(S) {
    var pool = [S.pose].concat(S.alt || []).filter(function (p) { return p !== lastPose; });
    if (!pool.length) pool = [S.pose];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function setFace(img, name) {
    if (!img) return;
    if (img.getAttribute("data-pose") === name) return;
    lastPose = name;
    stopLoop(img);
    img.setAttribute("data-pose", name);
    var still = "art/jack-" + name + ".webp";
    var a = ANIMS[name];
    clearTimeout(img._t);
    /* every pose change runs the dip-and-rise; the baked strips are only a bonus on top */
    if (REDUCED) {
      img.classList.remove("jk-anim"); img.removeAttribute("data-f");
      img.setAttribute("src", still); return;
    }
    if (!a) {
      img.classList.remove("jk-anim"); img.removeAttribute("data-f");
      poseDip(img, still, name); return;
    }
    /* the pose change is a move, not a swap: he dips away, the new pose arrives, and it
       rises back into place with a small turn, so the eye reads movement */
    img.classList.add("jk-move-out");
    clearTimeout(img._mv);
    img._mv = setTimeout(function () {
      if (img.getAttribute("data-pose") !== name) return;
      img.setAttribute("src", still);
      img.classList.remove("jk-move-out");
      img.classList.add("jk-move-in");
      clearTimeout(img._mv2);
      img._mv2 = setTimeout(function () { img.classList.remove("jk-move-in"); }, 260);
    }, 150);
    if (!document.getElementById("jk-move-style")) {
      var ms = document.createElement("style");
      ms.id = "jk-move-style";
      ms.textContent = ".jk-move-out{opacity:.28;transform:scale(.93) rotate(-2.5deg);transition:opacity .15s ease,transform .15s ease}" +
        ".jk-move-in{animation:jk-rise .26s cubic-bezier(.22,.61,.36,1)}" +
        "@keyframes jk-rise{0%{opacity:.3;transform:scale(.94) rotate(2deg) translateY(3px)}60%{opacity:1;transform:scale(1.03) rotate(-.6deg)}100%{opacity:1;transform:none}}" +
        "@media (prefers-reduced-motion:reduce){.jk-move-out,.jk-move-in{animation:none;transition:none;opacity:1;transform:none}}";
      document.head.appendChild(ms);
    }
    img.setAttribute("src", BLANK);
    img.setAttribute("data-f", a.f);
    img.classList.remove("jk-anim");
    void img.offsetWidth;
    img.classList.add("jk-anim");
    img._t = setTimeout(function () {
      if (img.getAttribute("data-pose") !== name) return;
      img.classList.remove("jk-anim"); img.removeAttribute("data-f");
      img.setAttribute("src", still);
    }, a.ms);
  }
  /* a pose change is a move, not a swap: he dips away, the new pose arrives, and it rises
     back into place with a small turn and overshoot */
  function poseDip(img, still, name) {
    if (!img) return;
    if (!document.getElementById("jk-move-style")) {
      var ms = document.createElement("style");
      ms.id = "jk-move-style";
      ms.textContent = ".jk-move-out{opacity:.28;transform:scale(.93) rotate(-2.5deg);transition:opacity .15s ease,transform .15s ease}" +
        ".jk-move-in{animation:jk-rise .26s cubic-bezier(.22,.61,.36,1)}" +
        "@keyframes jk-rise{0%{opacity:.3;transform:scale(.94) rotate(2deg) translateY(3px)}60%{opacity:1;transform:scale(1.03) rotate(-.6deg)}100%{opacity:1;transform:none}}" +
        "@media (prefers-reduced-motion:reduce){.jk-move-out,.jk-move-in{animation:none;transition:none;opacity:1;transform:none}}";
      document.head.appendChild(ms);
    }
    img.classList.remove("jk-move-in");
    img.classList.add("jk-move-out");
    clearTimeout(img._mv);
    img._mv = setTimeout(function () {
      if (img.getAttribute("data-pose") !== name) return;
      img.setAttribute("src", still);
      img.classList.remove("jk-move-out");
      void img.offsetWidth;
      img.classList.add("jk-move-in");
      clearTimeout(img._mv2);
      img._mv2 = setTimeout(function () { img.classList.remove("jk-move-in"); }, 260);
    }, 150);
  }

  /* one movement beat on a pose: the image never changes, only how it moves */
  function anim(img, cls, ms) {
    if (!img) return;
    img.classList.remove(cls);
    void img.offsetWidth;
    img.classList.add(cls);
    if (ms) setTimeout(function () { img.classList.remove(cls); }, ms);
  }
  /* one state table drives the pose, the loop, the movement beat and the line he says, so
     the seven states stay a set instead of drifting apart */
  /* one baked strip leads into each state, so a change of mood is a movement and not a cut.
     The strip is the same art he sent, played once, and then the state settles into its pose. */
  var STATE_CUT = {
    think: ["to-think", 520], answer: ["to-answer", 400], notfound: ["to-nope", 460],
    correct: ["to-nod", 440], proud: ["to-land", 540], wrong: ["to-err", 460],
    ignored: ["to-wave", 600], drag: ["to-land", 540], idle: ["to-idle", 400]
  };
  var lastState = null;
  function stripOnce(img, strip, ms) {
    if (!img || REDUCED) return;
    stopLoop(img);
    img.removeAttribute("data-pose");
    clearTimeout(img._t);
    img.setAttribute("src", BLANK);
    img.setAttribute("data-f", strip);
    img.classList.remove("jk-anim");
    void img.offsetWidth;
    img.classList.add("jk-anim");
    img._t = setTimeout(function () {
      img.classList.remove("jk-anim"); img.removeAttribute("data-f");
    }, ms);
  }
  function stateCut(name, cb) {
    var cut = STATE_CUT[name];
    if (REDUCED || !cut) { cb(); return; }
    stripOnce(cardFace(), cut[0], cut[1]);
    setTimeout(function () { stripOnce(headFace(), cut[0], cut[1]); }, 90);
    setTimeout(cb, Math.max(120, cut[1] - 90));
  }
  function jkState(name) {
    var S = (window.JACK_STATES || {})[name];
    if (!S) { if (name === "think") face("read"); else if (name === "answer") face("happy"); return; }
    var changed = lastState !== name;
    lastState = name;
    /* the face is the pose; the motion layer around it is what makes the state read as a
       mood rather than a picture. One call, the same name, every time. */
    try { if (window.JACK_MOTION) window.JACK_MOTION.set(name); } catch (e) {}
    var settle = function () {
      if (lastState !== name) return;
      var p0 = pickPose(S);
      setFace(cardFace(), p0);
      setTimeout(function () { if (lastState === name) setFace(headFace(), p0); }, 160);
      if (S.beat) { anim(cardFace(), S.beat, 900); setTimeout(function () { anim(headFace(), S.beat, 900); }, 160); }
      vary(name);
      blinkLoop(name);
    };
    if (S.loop) loopBoth(S.loop);
    if (changed) stateCut(name, settle); else settle();
    return S;
  }
  /* inside a state he keeps living: every few seconds he glances into a neighbouring pose
     and comes back, so the same state never looks identical twice. Pure pose swaps on the
     same art, and nothing at all under reduced motion. */
  var VAR = null;
  function stopVary() { if (VAR) { clearInterval(VAR); VAR = null; } }
  function vary(name) {
    stopVary();
    var S = (window.JACK_STATES || {})[name];
    if (!S || !S.alt || !S.alt.length || REDUCED) return;
    if (!document.getElementById("jk-fade-style")) {
      var st = document.createElement("style");
      st.id = "jk-fade-style";
      st.textContent = ".jk-face.jk-fade,.jk-av.jk-fade{opacity:.55;transition:opacity .16s ease}";
      document.head.appendChild(st);
    }
    VAR = setInterval(function () {
      var imgs = [cardFace(), headFace()].filter(Boolean);
      imgs.forEach(function (im) { im.classList.add("jk-fade"); });
      var pose = pickPose(S);
      setFace(cardFace(), pose);
      setTimeout(function () { setFace(headFace(), pose); }, 140);
      setTimeout(function () { imgs.forEach(function (im) { im.classList.remove("jk-fade"); }); }, 280);
    }, 2600 + Math.random() * 900);
  }

  /* he blinks too: a closed-eye frame from the same sheet, for a tenth of a second, at
     irregular gaps. Same art, no extra drawing, and nothing under reduced motion. */
  var BLINK = { think: "smug", answer: "ok", idle: "smug", correct: "ok", wrong: "smug", notfound: "sleepy", drag: "sleepy" };
  var BLK = null;
  function stopBlink() { if (BLK) { clearTimeout(BLK); BLK = null; } }
  function blinkLoop(name) {
    stopBlink();
    if (REDUCED) return;
    var f = BLINK[name] || "smug";
    var step = function () {
      BLK = setTimeout(function () {
        [cardFace(), headFace()].filter(Boolean).forEach(function (im) {
          var back = im.getAttribute("data-pose");
          if (!back) return;
          im.classList.add("jk-fade");
          im.setAttribute("src", "art/micro/" + f + ".webp");
          setTimeout(function () {
            im.setAttribute("src", "art/jack-" + back + ".webp");
            im.classList.remove("jk-fade");
          }, 120);
        });
        step();
      }, 3200 + Math.random() * 3800);
    };
    step();
  }

  function jkLine(name) {
    var S = (window.JACK_STATES || {})[name];
    return S ? (LANG === "ar" ? S.ar : S.en) : "";
  }

  function cardFace() { return activeD ? activeD.querySelector(".jk-face") : null; }
  function headFace() { return root ? root.querySelector("#jkAv") : null; }
  function idleFace() {
    if (!root) return;
    loopFace(root.querySelector("#jkFace"), "greet");
    loopFace(headFace(), "greet");
  }
  /* header and bubble act together but a beat apart, so it reads as one character
     reacting rather than two copies of the same picture */
  function face(name) {
    if (!root) return;
    setFace(cardFace(), name);
    setTimeout(function () { setFace(headFace(), name); }, 160);
  }
  /* the same state on both faces, a beat apart: the row face and the header avatar */
  function loopBoth(name) {
    if (!root) return;
    loopFace(cardFace(), name);
    var hf = headFace();
    setTimeout(function () { loopFace(hf, name); }, 160);
  }
  /* a nod the moment an answer lands: one shot on both faces, then back to the pose he was in */
  function nod() {
    if (!root || REDUCED) return;
    [cardFace(), headFace()].forEach(function (img, i) {
      if (!img) return;
      setTimeout(function () {
        var keep = img.getAttribute("data-pose");
        img.classList.remove("jk-loop"); img.removeAttribute("data-l"); img._ltok = null;
        img.setAttribute("src", BLANK);
        img.setAttribute("data-f", "to-nod");
        img.classList.remove("jk-anim");
        void img.offsetWidth;
        img.classList.add("jk-anim");
        setTimeout(function () {
          img.classList.remove("jk-anim"); img.removeAttribute("data-f");
          if (keep) img.setAttribute("src", "art/jack-" + keep + ".webp"); else img.setAttribute("src", "art/jack-happy.webp");
        }, 460);
      }, i * 160);
    });
  }
  /* a wave when the panel opens: one shot, then he settles into the greeting loop */
  function wave() {
    if (!root || REDUCED) return;
    [root.querySelector("#jkFace"), headFace()].forEach(function (img, i) {
      if (!img) return;
      setTimeout(function () {
        img.classList.remove("jk-loop"); img.removeAttribute("data-l"); img._ltok = null;
        img.setAttribute("src", BLANK);
        img.setAttribute("data-f", "to-wave");
        img.classList.remove("jk-anim");
        void img.offsetWidth;
        img.classList.add("jk-anim");
        setTimeout(function () {
          img.classList.remove("jk-anim"); img.removeAttribute("data-f");
          loopFace(img, "greet");
        }, 620);
      }, i * 140);
    });
  }
  function react() { /* the transition sprites carry the hop, the shake and the slump */ }
  /* between answers he is never frozen: a slow float, plus a two-pose cycle now and then */
  function startIdle() {
    stopIdle();
    idleTimer = setInterval(function () {
      if (busy || !root || root.hidden) return;
      idleFlip = !idleFlip;
      if (idleFlip) {
        var hf = headFace();
        setFace(root.querySelector("#jkFace"), "happy");
        if (hf) setFace(hf, "happy");
        setTimeout(function () {
          if (busy || !root || root.hidden) return;
          idleFace();
        }, 1400);
      }
    }, 9000);
  }
  function stopIdle() { if (idleTimer) { clearInterval(idleTimer); idleTimer = null; } }

  /* a person does not sit silent forever: after a long pause he says one quiet line, once */
  var nudgeTimer = null, nudged = false;
  function botRow() {
    var d = document.createElement("div");
    d.className = "jk-row bot jk-ans";
    d.innerHTML = '<img class="jk-face" src="art/jack-wink.webp" alt=""><div class="jk-bubble"></div>';
    elOut.appendChild(d);
    activeD = d;
    scrollEnd(d);
    return d;
  }
  function armNudge() {
    clearTimeout(nudgeTimer);
    if (nudged || !LAST) return;
    nudgeTimer = setTimeout(function () {
      if (!root || root.hidden || busy) return;
      nudged = true;
      jkState("ignored");
      var d = botRow();
      setAns(d, pick("idle", T().idleNudge));
      scrollEnd(d);
    }, 95000);
  }
  function card(q) {
    var u = document.createElement("div");
    u.className = "jk-row user";
    u.innerHTML = '<div class="jk-bubble">' + esc(q) + '</div>';
    isolateLatin(u);
    var d = document.createElement("div");
    d.className = "jk-row bot jk-ans";
    d.innerHTML = '<img class="jk-face" src="art/jack-read.webp" alt="">' +
      '<div class="jk-bubble jk-wait"><span class="jk-status">' + T().thinking + '</span>' +
      '<span class="jk-dots"><i></i><i></i><i></i></span></div>';
    elOut.appendChild(u); elOut.appendChild(d);
    activeD = d;
    jkState("think");
    var hf0 = headFace(); if (hf0) setTimeout(function () { loopFace(hf0, "think"); }, 160);
    clearTimeout(waitTimer);
    /* a slow round trip says so instead of spinning silently */
    waitTimer = setTimeout(function () {
      var s = d.querySelector(".jk-status");
      if (s && d.querySelector(".jk-wait")) s.textContent = T().still;
    }, 5500);
    return d;
  }
  function bubble(d) { return d.querySelector(".jk-bubble"); }
  /* a string rendered inside a bubble carries its own direction, so an English line in the
     Arabic card keeps its full stop at the end */
  function dirOf(t) {
    var s = String(t || "");
    var ar = (s.match(/[\u0600-\u06FF]/g) || []).length;
    var en = (s.match(/[A-Za-z]/g) || []).length;
    return ar > en ? "rtl" : "ltr";
  }
  /* what they sent sits above his reply, so the conversation reads as "you showed me this,
     I said that" */
  function showAttachment(d, att) {
    if (!att) return;
    var b = bubble(d);
    if (!b) return;
    if (/^image\//.test(att.mime)) {
      var im = document.createElement("img");
      im.className = "jk-att-img"; im.src = att.dataUrl; im.alt = att.name;
      b.insertBefore(im, b.firstChild);
    } else {
      var fc = document.createElement("div");
      fc.className = "jk-file-sent"; fc.textContent = att.name;
      b.insertBefore(fc, b.firstChild);
    }
    scrollEnd(d);
  }
  function setAns(d, html) {
    clearTimeout(waitTimer);
    var b = bubble(d);
    b.classList.remove("jk-wait");
    b.innerHTML = html;
    b.setAttribute("dir", dirOf(String(html).replace(/<[^>]*>/g, " ")));
    isolateLatin(b);
  }
  /* only the pages the answer actually used: a passage counts when its own words show up
     in the answer text. Two chips at most, and the best one if none match. */
  /* a page worth citing holds prose: a cover, a table of contents or a list of headings
     shares words with everything and would make a meaningless citation */
  function isProse(t) {
    var s = String(t || "");
    var sentences = (s.match(/[.!?](\s|$)/g) || []).length;
    var lines = s.split("\n").filter(function (l) { return l.trim(); });
    var words = s.split(/\s+/).filter(Boolean).length;
    var perLine = lines.length ? words / lines.length : 0;
    return sentences >= 2 && perLine >= 4;
  }
  /* how much a word tells you: a term that sits in two chunks of the book counts far more
     than one that sits in fifty. This is what stops a common page ("the stomach empties")
     from taking the chip from the page that actually carries the answer ("gastrin release") */
  function idfOf(w, df) {
    var N = 0, k;
    for (k in df) N++;
    var d = df && df[w];
    if (!N || !d) return 1;
    return Math.log(1 + (N - d + 0.5) / (d + 0.5));
  }
  function focusHits(hits, present, df) {
    if (!hits || hits.length < 2 || !present || !present.length) return hits;
    var i;
    var scored = hits.map(function (h, ix) {
      var words = norm(h.c.t).split(" ");
      var s = 0;
      present.forEach(function (w) { if (words.indexOf(w) >= 0) s += idfOf(w, df); });
      return { h: h, s: s, i: ix };
    });
    var lead = scored[0];
    var book = lead.h.c.id;
    var same = scored.filter(function (x) { return x.h.c.id === book; });
    var best = same.slice().sort(function (a, b) { return (b.s - a.s) || (a.i - b.i); })[0];
    /* only move the leader for a passage of the same book that carries clearly more of the
       rare terms: another book's page cannot be vouched for, and a wrong citation is worse */
    if (!best || best.i === 0 || best.s < lead.s * 1.25) return hits;
    scored.sort(function (a, b) { return (b.s - a.s) || (a.i - b.i); });
    var out = scored.map(function (x) { return x.h; });
    for (i = 0; i < out.length; i++) hits[i] = out[i];
    return hits;
  }
  function usedHits(hits, answer, df) {
    if (!hits.length) return [];
    if (!answer) return hits.slice(0, 2);
    var at = " " + norm(answer) + " ";
    var scored = hits.map(function (h) {
      var words = norm(h.c.t).split(" ").filter(function (w) { return w.length >= 5; });
      var seen = {}, hit = 0, wsum = 0, wtot = 0;
      words.forEach(function (w) {
        if (seen[w]) return;
        seen[w] = 1;
        var iw = idfOf(w, df);
        wtot += iw;
        if (at.indexOf(" " + w + " ") >= 0) { hit++; wsum += iw; }
      });
      return { h: h, hit: hit, wsum: wsum, ratio: wtot ? wsum / wtot : 0 };
    });
    var seen2 = {};
    var best = scored.length ? Math.max.apply(null, scored.map(function (x) { return x.wsum; })) : 0;
    var leadBook = hits[0].c.id;
    var ranked = scored.filter(function (x) { return x.hit >= 2 && x.ratio >= 0.10; })
      .sort(function (a, b) { return (b.wsum - a.wsum) || (b.hit - a.hit); });
    /* the chip stays in the book the answer was built from: a page number from another book
       cannot be vouched for here */
    var inBook = ranked.filter(function (x) { return x.h.c.id === leadBook; });
    if (inBook.length) ranked = inBook;
    ranked = ranked
      .filter(function (x) { var k = x.h.c.id + "|" + x.h.c.p; if (seen2[k]) return false; seen2[k] = 1; return true; });
    var keep = ranked.filter(function (x, i) {
      /* the first chip always stands. A second one only from the same book on another page:
         another book's page number cannot be vouched for here, and a wrong citation is worse
         than a missing one. It also has to be a strong match in its own right. */
      if (i === 0) return true;
      if (!ranked[0] || x.h.c.id !== ranked[0].h.c.id) return false;
      return isProse(x.h.c.t) && x.hit >= 4 && x.ratio >= 0.18 && x.wsum >= best * 0.6;
    })
      .slice(0, 2).map(function (x) { return x.h; });
    return keep.length ? keep : [hits[0]];
  }
  /* keep the newest answer and its source chips in view: any ancestor that scrolls
     gets pushed to the end, plus the page itself */
  function scrollEnd(d) {
    var go = function () {
      var b = d.closest ? d.closest(".jk-body") : null;
      if (b) b.scrollTop = b.scrollHeight;
    };
    go(); setTimeout(go, 80); setTimeout(go, 320);
  }
  /* the page as it really is, opened on the sentence the answer came from and marked
     there, with the rest of the page sitting above and below it */
  function peekHTML(pageText, answer) {
    var txt = tidyNum(reflow(pageText))
      .replace(/[\u00ab\u00bb\u2039\u203a]/g, "").replace(/\(R\)|\u00ae/g, "")
      .replace(/(^|\n|[.:;]\s+)e\s+(?=[A-Z][a-z]+ )/g, "$1")
      .replace(/[ \t]{2,}/g, " ").replace(/^\s*[+\u2022]\s+/gm, "");
    var sents = txt.split(/(?<=[.!?])\s+/).filter(function (x) { return x.trim(); });
    if (!sents.length) return esc(txt);
    var aw = {};
    norm(answer || "").split(" ").forEach(function (w) { if (w.length > 3) aw[w] = 1; });
    var best = 0, bs = -1;
    sents.forEach(function (x, i) {
      var n = norm(x).split(" ").filter(function (w) { return aw[w]; }).length;
      if (n > bs) { bs = n; best = i; }
    });
    if (bs <= 0) best = 0;
    return sents.map(function (x, i) {
      return i === best ? '<mark class="jk-hit">' + esc(x) + "</mark>" : esc(x);
    }).join(" ");
  }
  function addSources(d, hits, answer, df) {
    var use = usedHits(hits, answer, df);
    /* the page the answer stands on is the highest-ranked passage, full stop: the model's own
       reading order can drift, and then the chip and the text disagree about the same answer */
    if (hits && hits.length) {
      var lead = hits[0];
      if (!use.some(function (h) { return h.c.id === lead.c.id && h.c.p === lead.c.p; })) use.unshift(lead);
    }
    if (!use.length) return;
    /* the page this answer stands on. The chip shows it, and every line that names a page
       (the model's own follow-up, the ask-back) uses the same one */
    PAGE = use[0].c.p;
    var wrap = document.createElement("div");
    wrap.className = "jk-srcs";
    use.forEach(function (h) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "jk-src";
      b.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>' +
        '<span>' + subName(h.c.id, bookName(h.c.id)) + ' · p. ' + h.c.p + '</span>';
      b.onclick = function () {
        /* the chip turns like a page as the passage opens under it */
        b.classList.remove("jk-flip");
        void b.offsetWidth;
        b.classList.add("jk-flip");
        var old = d.querySelector(".jk-snip");
        var wasOpen = old && old.getAttribute("data-for") === h.c.id + ":" + h.c.p;
        if (old) old.remove();
        if (wasOpen) { b.classList.remove("jk-on"); scrollEnd(d); return; }
        b.classList.add("jk-on");
        var sn = document.createElement("div"); sn.className = "jk-snip";
        sn.setAttribute("dir", "ltr"); sn.setAttribute("lang", "en");
        sn.setAttribute("data-for", h.c.id + ":" + h.c.p);
        sn.innerHTML = peekHTML(h.c.t, answer);
        var hit = sn.querySelector(".jk-hit");
        if (hit && hit.scrollIntoView) setTimeout(function () { hit.scrollIntoView({ block: "center" }); }, 60);
        wrap.parentNode.insertBefore(sn, wrap.nextSibling);
      };
      wrap.appendChild(b);
    });
    bubble(d).appendChild(wrap);
    /* the answer came from a book the question was not pointed at: name both, so a page from a
       neighbouring book never reads as a confident answer to what was asked. The asked book is
       the chip the student picked, or the book the router named when they left it on all. */
    var asked = current !== "all" ? current : LASTROUTE;
    if (asked && use[0].c.id !== asked) {
      var nt = document.createElement("div");
      nt.className = "jk-note";
      nt.textContent = fill(T().crossMiss || T().cross, bookName(use[0].c.id), subName(asked, bookName(asked)), use[0].c.p);
      bubble(d).insertBefore(nt, wrap);
    }
    isolateLatin(bubble(d));
    scrollEnd(d);
  }
  /* the three ways forward Jack offers under an answer */
  function addFollow(d) {
    var wrap = document.createElement("div");
    wrap.className = "jk-follow";
    followLabels().forEach(function (label) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "jk-fbtn"; b.textContent = label;
      b.onclick = function () {
        if (!elQ) return;
        /* the button does what it says in the language of the topic, and it asks in that
           language: a tapped label never flips the language of the conversation */
        elQ.value = followPhrase(label);
        ask();
      };
      wrap.appendChild(b);
    });
    isolateLatin(wrap);
    bubble(d).appendChild(wrap);
    scrollEnd(d);
  }
  var NOPE = "Not in the books";
  function showNope(d, blurry, mention) {
    jkState("notfound");
    var cf = cardFace();
    if (cf) { cf.classList.remove("jk-live"); loopFace(cf, "nope"); }
    var hn = headFace(); if (hn) loopFace(hn, "nope");
    if (blurry) { setAns(d, '<b class="jk-nope">' + T().nope + '</b><br>' + T().blurry); return; }
    /* the topic is named somewhere in the books but not answered: say that, with the page */
    if (mention && mention.term) {
      var body = String((mention.dmg && T().mentionDmg) || T().mentionBody || T().nopeBody)
        .replace("%T", mention.term).replace("%B", mention.book || mention.id).replace("%P", String(mention.p));
      setAns(d, '<b class="jk-nope">' + T().nopeMention + '</b><br>' + body);
      return;
    }
    setAns(d, '<b class="jk-nope">' + T().nope + '</b><br>' + T().nopeBody);
  }
  function showErr(d, msg, retry) {
    face("shrug");
    var cf0 = cardFace(); if (cf0) cf0.classList.remove("jk-live");
    d.classList.add("jk-err");
    setAns(d, msg);
    if (retry) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "jk-retry"; b.textContent = T().retry;
      b.onclick = function () { d.remove(); ask(); };
      bubble(d).appendChild(b);
    }
  }
  function showMock(d, hits, q) {
    /* preview only, no key yet: the top passage is the answer body, revealed word by word
       so the real streaming behaviour is visible before the key exists */
    var a = hits[0];
    var qs = new URLSearchParams(location.search);
    var text = qs.get("ans") || a.c.t.trim();
    /* ?brief=1 previews the keyed path - his own short answer, no quoted passage - so the
       layout can be checked before a key exists */
    if (qs.get("brief") === "1") {
      face("read");
      var bd = text, bi = 0, bt = bd.split(/(\s+)/);
      var step = function () {
        bi++;
        setAns(d, fmt(bt.slice(0, bi).join("")));
        scrollEnd(d);
        if (bi < bt.length) { setTimeout(step, 18); return; }
        face("happy");
        addSources(d, hits, bd); addFollow(d); addAskBack(d, hits);
        face("celebrate");
        setTimeout(nod, 500);
        LAST = { hits: hits, total: hits.length };
        HISTORY.push({ q: q, a: bd });
        memTurn(q, a.c.id, a.c.p, bookName(a.c.id));
        saveHist();
      };
      step();
      return;
    }
    /* without a key the body is the passage itself, so he introduces it in his own voice
       instead of dropping a wall of book text on the student */
    var lead = '<div class="jk-lead">' +
      esc(fill(pick("lead", T().leadLine), bookName(a.c.id), "", a.c.p)) + '</div>';
    var quote = function (h) { return '<div class="jk-quote" dir="ltr" lang="en">' + h + '</div>'; };
    var delay = parseInt(qs.get("slow") || "0", 10);
    var tokms = parseInt(qs.get("tok") || "24", 10);
    var land = function () {
      face("happy");
      anim(cardFace(), "jk-live", 0);
      loopBoth("answer");
      var toks = text.split(/(\s+)/), i = 0, acc = "", paras = 0;
      var tick = function () {
        acc += toks[i++] || "";
        setAns(d, lead + quote(fmt(acc)));
        scrollEnd(d);
        var n = (acc.match(/\n\s*\n|\n\s*[-\u2022]/g) || []).length;
        if (n > paras) { paras = n; anim(cardFace(), "jk-beat", 320); }
        if (i < toks.length) { setTimeout(tick, tokms); return; }
        setAns(d, lead + quote(fmt(text)));
        prependReact(d, reactLine(q, { top: MINSCORE * 2 }, {}));
        addSources(d, hits, text); addFollow(d); addAskBack(d, hits);
        var cf = cardFace(); if (cf) cf.classList.remove("jk-live");
        face("celebrate");
        setTimeout(nod, 700);
        LAST = { hits: hits, total: hits.length };
        HISTORY.push({ q: q, a: text }); saveHist();
        memTurn(q, a.c.id, a.c.p, bookName(a.c.id));
      };
      tick();
    };
    if (delay > 0) setTimeout(land, delay); else land();
  }


  /* ---------- flow ---------- */
  var RCACHE = {}, LAST = null, INTRO = false;
  /* a repeated question on the same subject reuses the passages instead of re-scanning
     all 489 chunks, so the second ask is instant */
  function retrieveCached(q) {
    var k = current + "|" + norm(q);
    if (!RCACHE[k]) {
      var p;
      if (offlineMode()) {
        p = retrieve(q);
      } else if (!jackAuth()) {
        var ne = new Error("nosignin"); ne.nosignin = true; p = Promise.reject(ne);
      } else {
        /* one retry for a cold or flaky instance, then say what failed. The books are never
           pulled down to the device as a quiet substitute: that is the slow path. */
        var md = INTRO ? "intro" : "";
        p = retrieveServer(q, md).catch(function (e) {
          if (e && e.status && e.status < 500) throw e;
          try { console.warn("[jack] server lookup retry", e && e.message); } catch (x) {}
          return retrieveServer(q, md);
        });
      }
      RCACHE[k] = p.catch(function (e) { delete RCACHE[k]; throw e; });
    }
    return RCACHE[k];
  }
  /* while he is still typing, the passages start coming: the search runs on the function in
     the pause between keystrokes, so pressing send does not pay for it */
  var preT = 0, preDone = {};
  function prefetch(txt) {
    var t = String(txt || "").trim();
    if (t.length < 8 || busy || ATTACH || !ready()) return;
    if (socialIntent(t) || isFollowUp(t)) return;
    var k = current + "|" + norm(t);
    if (preDone[k] || RCACHE[k]) return;
    preDone[k] = 1;
    retrieveCached(t).catch(function () { delete preDone[k]; });
  }
  /* the same question on the same subject comes back from the last answer with nothing sent:
     the second ask is instant */
  /* the answer cache is keyed on the build too, so a prompt change actually reaches a
     student who has asked the same question before */
  var ANSKEY = "jack.ans." + INDEXVER + "." + (window.JACK_VER || "0");
  /* the books' own build id and the set of books go into the key as well: a re-index that
     swaps a book must not hand a student an old answer just because nobody bumped INDEXVER */
  function ansBuildSig() {
    var b = (INDEX && INDEX.built) ? String(INDEX.built) : "nobuild";
    var ids = ((INDEX && INDEX.subjects) || []).map(function (s) { return s.id; }).sort().join(",");
    return b + "|" + ids;
  }
  function ansKey() { return ANSKEY + "." + ansBuildSig(); }
  function ansAll() { try { return JSON.parse(localStorage.getItem(ansKey()) || "{}"); } catch (e) { return {}; } }
  function ansGet(k) { var a = ansAll(); return a[k] || null; }
  function ansPut(k, v) {
    try {
      /* a fallback is never stored: the answer did not come through, so nothing may be
         served in its place later; the moment the model is back the real answer lands */
      if (!v || !v.t || String(v.t).indexOf(T().errHeld) >= 0) return;
      var a = ansAll(), ks = Object.keys(a);
      a[k] = v;
      if (ks.length > 23) {
        ks.sort(function (x, y) { return (a[x].ts || 0) - (a[y].ts || 0); });
        for (var i = 0; i <= ks.length - 23; i++) delete a[ks[i]];
      }
      localStorage.setItem(ANSKEY, JSON.stringify(a));
    } catch (e) {}
  }
  /* What a short line under an answer is actually asking for. A follow-up must not be read
     as a new question: it stays on the passages the last answer used, and it is asked in the
     language of the topic, so an English "go deeper" on an Arabic topic still answers in
     Arabic. The three buttons under an answer are just three of these intents. */
  var FOLLOW_INTENTS = [
    ["more", ["فسّر أكتر", "اشرح أكتر", "اشرحلي أكتر", "كمّل", "كمل", "زيد", "Explain more", "Go deeper", "More", "Go on", "Keep going"]],
    ["simpler", ["بسّطها", "بسطها", "مش فاهم", "مش واضح", "وضّح", "وضح أكتر", "Say it simpler", "Simpler", "I don't get it", "Explain it simply"]],
    ["why", ["ليه", "ليه؟", "ليش", "ازاي", "Why", "Why?", "How come"]],
    ["example", ["مثال", "مثال؟", "Example", "An example", "Give me an example"]],
    ["quiz", ["اسألني MCQ", "اسألني أسئلة", "اختبرني", "Ask me an MCQ", "Quiz me on this", "Test me"]],
    ["page", ["أنهي صفحة؟", "انهي صفحة", "فين الصفحة", "Which page?", "Which page"]]
  ];
  var FOLLOW_PHRASE = {
    ar: { more: "اشرح أكتر", simpler: "بسّطها", why: "ليه؟", example: "مثال", quiz: "اسألني MCQ", page: "أنهي صفحة؟" },
    en: { more: "Explain more", simpler: "Say it simpler", why: "Why?", example: "Give me an example", quiz: "Ask me an MCQ", page: "Which page?" }
  };
  /* the language of the conversation right now: the last real question, or the panel's own
     language before any question has been asked */
  function topicLang() { return (TOPIC_LANG === "en" || TOPIC_LANG === "ar") ? TOPIC_LANG : LANG; }
  function followPhrase(label) {
    var it = followIntent(label), tl = topicLang();
    return (it && FOLLOW_PHRASE[tl] && FOLLOW_PHRASE[tl][it]) || label;
  }
  function followIntent(q) {
    var s = norm(q);
    if (!s) return null;
    for (var i = 0; i < FOLLOW_INTENTS.length; i++) {
      var set = FOLLOW_INTENTS[i][1];
      for (var j = 0; j < set.length; j++) if (norm(set[j]) === s) return FOLLOW_INTENTS[i][0];
    }
    return null;
  }
  function isFollowUp(q) { return !!followIntent(q); }
  /* the language of the topic, not of the follow-up: a follow-up keeps it, a real new
     question sets it */
  var TOPIC_LANG = "";
  function arText(s) { return /[\u0600-\u06FF]/.test(String(s || "")); }
  /* whatever the model does, a citation never stays in his sentence: the chip carries it */
  var BOOKNAMES = "Anatomy|Physiology|Pathology|Histology|Microbiology|Parasitology|Pharmacology|Biochemistry|PHARMA GIT|BIO GIT|PHYSIOLOGY GIT";
  function deCite(t) {
    if (!t) return t;
    var out = String(t);
    var re1 = new RegExp("(\\b(?:" + BOOKNAMES + ")\\b(?:[ \\t]*\\u00b7[ \\t]*GIT)?[ \\t]*(?:\\u00b7|\\.|,)?[ \\t]*(?:p\\.|page|\\u0635\\u0641\\u062d\\u0629)[ \\t]*\\d{1,3}\\.?)", "gi");
    var re2 = /(^|[\s\u060c,.;:])[\u00b7]?[ \t]*p\.[ \t]*\d{1,3}(?![\d])/gi;
    out = out.replace(re1, " ").replace(re2, "$1");
    out = out.replace(/[ \t]*\u00b7[ \t]*\u00b7[ \t]*/g, " \u00b7 ");
    out = out.replace(/[ \t]{2,}/g, " ");
    out = out.replace(/[ \t]+([\u060c,.!?\u061f])/g, "$1");
    out = out.replace(/\n{3,}/g, "\n\n").trim();
    return out;
  }

  function ask() {
    var q = (elQ.value || "").trim();
    if (!q && !ATTACH) return;
    /* a second question while the first is still answering is kept, not dropped: it goes out
       the moment he is free, and the box empties now */
    if (busy) {
      PENDING = { q: q, att: ATTACH };
      ATTACH = null; showAttachChip(); elQ.value = "";
      return;
    }
    setLang(isAr(q) ? "ar" : "en");
    /* the books are still arriving: keep the question, say so out loud, and send it the moment
       they land. Dropping it silently is what makes the button feel dead. */
    /* the index only feeds the subject chips and the offline path. The server has its own
       copy of the books, so a question does not wait for the page to finish downloading an
       index it will not use: that wait is what made a simple greeting sit on "loading". */
    if (!INDEX && !ready()) {
      PENDING = { q: q, att: ATTACH };
      ATTACH = null; showAttachChip();
      elQ.value = "";
      var dw = botRow();
      setAns(dw, T().loadingBooks);
      scrollEnd(dw);
      return;
    }
    busy = true; elSend.disabled = true;
    var d = card(q);
    /* the question leaves the box the moment it is sent: the bubble above is the record.
       Queued questions clear in the branch above, so the box is empty in both cases */
    elQ.value = "";
    var done = function () {
      /* nothing may end in silence: if this answer bubble is still empty, say something */
      var bb = bubble(d);
      if (bb && !String(bb.innerText || "").trim()) setAns(d, T().vague);
      busy = false; elSend.disabled = false; armNudge();
      if (PENDING) {
        var pn = PENDING; PENDING = null;
        if (pn.att) { ATTACH = pn.att; showAttachChip(); }
        elQ.value = pn.q || "";
        setTimeout(function () { ask(); }, 80);
      }
    };
    captureName(q);
    /* hello, thanks, a joke, a scared message: a person answers those, not the search */
    if (isHaveQ(q)) { showHave(d); HISTORY.push({ q: q, a: T().haveLead }); saveHist(); done(); return; }
    if (isIntroQ(q)) {
      /* with a subject in hand he reads that book's opening pages; with none he asks which */
      if (!current || current === "all") { showIntroOffer(d); HISTORY.push({ q: q, a: T().introLead }); saveHist(); done(); return; }
      INTRO = true;
    }
    var soc = socialIntent(q);
    if (soc) { replySocial(d, q, soc, done); return; }
    /* he pushed back: no argument, the page goes back up and they read it together */
    if (isPushback(q) && LAST && LAST.hits.length) {
      var hb = LAST.hits[0], la = (HISTORY[HISTORY.length - 1] || {}).a || "";
      face("confused"); loopBoth("care");
      setTimeout(function () {
        setAns(d, '<div class="jk-note jk-mem">' + esc(T().pushBack) + '</div>' +
          '<div class="jk-snip jk-rise" dir="ltr" lang="en">' + peekHTML(hb.c.t, la) + "</div>");
        addSources(d, [hb], la);
        face("read");
        HISTORY.push({ q: q, a: T().pushBack });
        saveHist();
        done();
      }, 320);
      return;
    }
    /* the three buttons under an answer, and anything that means the same thing in either
       language, stay on the passages that answer used */
    var fi = LAST ? followIntent(q) : null;
    var fu = !!fi;
    if (!fu && q && !ATTACH) TOPIC_LANG = arText(q) ? "ar" : "en";
    var mcq = /mcq|question|\u0627\u0645\u062a\u062d\u0646|\u0627\u0633\u0626\u0644|\u0623\u0633\u0626\u0644|\u0627\u0633\u0626\u0644\u0629|\u0623\u0633\u0626\u0644\u0629/i.test(q);
    /* asked before, same subject, same books: no round trip at all */
    if (!ATTACH && !fu && !mcq && !page) {
      var ch = ansGet(current + "|" + norm(q));
      if (ch && ch.t) {
        face("happy");
        setAns(d, fmt(ch.t));
        if (ch.h && ch.h.length) { addSources(d, ch.h, ch.t); addFollow(d); addAskBack(d, ch.h); }
        var cfz = cardFace(); if (cfz) cfz.classList.remove("jk-live");
        face("celebrate");
        HISTORY.push({ q: q, a: ch.t });
        LAST = { hits: ch.h || [], total: (ch.h || []).length };
        saveHist(); done(); return;
      }
    }
    var guess = isGuess(q);
    var att = ATTACH;
    if (att) { ATTACH = null; showAttachChip(); }
    /* a file without a key is answered honestly and immediately: no search, no guessing */
    if (att && !ready()) {
      face("confused");
      setTimeout(function () {
        setAns(d, fmt(String(T().sawFile).replace("%F", att.name)));
        showAttachment(d, att);
        addFollow(d);
        HISTORY.push({ q: q || att.name, a: T().sawFile });
        saveHist();
        done();
      }, 260);
      return;
    }
    /* a picture is read first: the words inside it become the question, and the normal
       grounded answer then runs on those words with the picture still in front of the model */
    if (att && /^image\//.test(att.mime) && !q) {
      face("read"); jkState("think");
      setAns(d, T().readingImg);
      runModel({ sys: T().readImgSys, user: T().readImgUser, img: { mime: att.mime, b64: att.b64 } }, function (t) { setAns(d, fmt(t)); })
        .then(function (full) {
          var txt = String(full || "").replace(/^\s+|\s+$/g, "");
          if (!txt || /^none\.?$/i.test(txt) || txt.length < 3) { setAns(d, T().noText); done(); return; }
          elQ.value = txt.split("\n").slice(0, 6).join(" ").slice(0, 300);
          ATTACH = att; showAttachChip();
          var u0 = d.previousSibling;
          if (u0 && u0.className && String(u0.className).indexOf("user") >= 0 && u0.parentNode) u0.parentNode.removeChild(u0);
          if (d && d.parentNode) d.parentNode.removeChild(d);
          busy = false; elSend.disabled = false;
          ask();
        })
        .catch(function () { setAns(d, T().errNet); done(); });
      return;
    }
    var page = /which page|\u0627\u0646\u0647\u064a \u0635\u0641\u062d\u0629|\u0623\u0646\u0647\u064a \u0635\u0641\u062d\u0629|\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629/i.test(q);
    var rp = fu ? Promise.resolve({ hits: LAST.hits, total: LAST.total, top: 99, weak: false, bad: 0 }) : (function () {
      return retrieveCached(q).then(function (r0) {
        var ok = r0 && r0.hits && r0.hits.length && !r0.weak && (r0.top || 0) >= MINSCORE;
        if (ok || !ready()) return r0;
        /* the wording missed: search again with the subject's own terms */
        return expandQuery(q).then(function (extra) {
          if (!extra.length) return r0;
          return retrieveCached(q + " " + extra.join(" ")).then(function (r2) {
            if (r2 && (r2.top || 0) > (r0.top || 0) * 1.05 && r2.hits && r2.hits.length) return r2;
            return r0;
          });
        }).catch(function () { return r0; });
      });
    })();
    var gaveUp = false, got = null;
    var RETWATCH = setTimeout(function () {
      if (gaveUp) return;
      gaveUp = true;
      showErr(d, T().errSlow, true);
      done();
    }, 20000);
    rp.then(function (r) {
      clearTimeout(RETWATCH);
      if (gaveUp) return;
      /* the passages are held from here on: if anything later in this answer throws, a good
         retrieval must not end in a dead error box. The top passage and its page are shown
         with a line that says plainly it is not the finished answer */
      got = (r && r.hits) || null;
      /* a picture is answered from the picture: the search decides which pages back it up,
         not whether he may speak. With nothing found he still reads it and says so */
      INTRO = false;
      if (!r.total && !att) {
        if (nWords(q) <= 3 && !r.net) { showVague(d); done(); return; }
        showErr(d, r.net ? T().errNet : T().errNoBooks, true); done(); return;
      }
      if (!att && !fu && (!r.hits.length || (r.top || 0) < MINSCORE || r.weak)) {
        if (nWords(q) <= 3) { showVague(d); done(); return; }
        showNope(d, false, r.mention); done(); return;
      }
      if (!att && !fu && (r.bad || 0) > 0.4 && (r.top || 0) < MINSCORE * 1.6) { showNope(d, true); done(); return; }
      /* "which page" needs no model and no key: the passages are already in hand */
      if (page && LAST && LAST.hits.length) {
        var h0 = LAST.hits[0];
        face("happy");
        setAns(d, pageAnsHTML(h0));
        addSources(d, [h0], h0.c.t);
        face("celebrate");
        HISTORY.push({ q: q, a: "page " + h0.c.p });
        memTurn(q, h0.c.id, h0.c.p, bookName(h0.c.id));
        saveHist();
        done(); return;
      }
      if (!ready()) {
        if (att) {
          setAns(d, fmt(String(T().sawFile).replace("%F", att.name)));
          face("confused"); addFollow(d); done(); return;
        }
        if (/[?&]mock=1/.test(location.search)) showMock(d, r.hits, q);
        else showErr(d, T().errSetup, false);
        done(); return;
      }
      face("read");
      if (guess) { face("confused"); setTimeout(function () { face("read"); }, 700); }
      /* the rarest words of the question decide which passage leads. The model names the
         page of the passage it reads first, so that passage has to be the one that answers */
      r = { hits: r.hits, total: r.total, top: r.top, weak: r.weak, bad: r.bad, df: r.df };
      /* a follow-up goes to the model in the language of the topic, whatever words the
         student tapped, so the answer never switches language mid-conversation */
      var qModel = (fu && fi) ? ((FOLLOW_PHRASE[TOPIC_LANG === "en" ? "en" : "ar"] || {})[fi] || q) : q;
      var p = buildPrompt(qModel, r.hits, LANG, { follow: fu, mcq: mcq, page: page, guess: guess, file: !!att });
      /* overview, comparison, mechanism and "اشرح" are the shapes the light tier answers thin:
         they go to gemini-3.5-flash. A plain lookup keeps the fast tier */
      /* OFF by default: measured today, gemini-3.5-flash returned 503 on this key while the
         light tier answered in 1.3 s. The override is wired and switched off until the function
         falls back to the default route when the strong tier fails */
      if (isHardShape(q) && CFG.deepModel) p.model = CFG.deepModel;
      if (att) {
        p.sys = p.sys + "\n" + T().fileAsk;
        if (/^image\//.test(att.mime)) p.sys = p.sys + "\n" + T().imgRead;
        p.user = p.user + (q ? "" : "\n\nThe student sent this without a question. Tell them what it is and what matters on it.");
        if (/^image\//.test(att.mime) || att.mime === "application/pdf") p.img = { mime: att.mime, b64: att.b64 };
      }
      var acc = "", paras = 0, stalled = false;
      /* a stream that never starts must not leave him sitting silent, and a first token that has
         not come in time is a slow call, not a dead network: the old 30 s cap fired on a healthy
         but slow stream, told the student the service was unreachable, and gave up. Now the first
         stall is retried silently, and only a second one is reported, as slow. */
      var gen = 0, retried = false, WATCH = null;
      function armWatch(ms) { clearTimeout(WATCH); WATCH = setTimeout(onStall, ms); }
      function onStall() {
        if (acc.trim() || stalled) return;
        if (!retried) {
          /* nothing came back: run the same call again without saying so, keep the progress line
             up, and let the abandoned attempt's late tokens fall on the floor */
          retried = true;
          gen++;
          acc = ""; paras = 0;
          setAns(d, "");
          jkState("read");
          armWatch(45000);
          attempt();
          return;
        }
        stalled = true;
        jkState("notfound");
        showErr(d, T().errSlow, true);
        done();
      }
      function sinkFor(g) {
      var sink = function (t) {
        if (stalled || g !== gen) return;
        acc += t;
        /* the function sends a newline heartbeat while the model is starting, so the line is
           never dead; it must not wipe the progress line either - only real text does that */
        if (!acc.trim()) return;
        jkState("answer");
        anim(cardFace(), "jk-live", 0);
        loopBoth("answer");
        setAns(d, fmt(deCite(acc.replace(/\[\[\s*p?\d{1,2}\s*\]\]/gi, ""))));
        scrollEnd(d);
        /* a small gesture beat at each paragraph break, so the stream is not one long stare */
        var n = (acc.match(/\n\s*\n|\n\s*[-\u2022]/g) || []).length;
        if (n > paras) { paras = n; anim(cardFace(), "jk-beat", 320); }
      };
      sink.reset = function () { if (stalled || g !== gen) return; acc = ""; paras = 0; setAns(d, ""); };
      return sink;
      }
      function attempt() {
      var g = gen, sink = sinkFor(g);
      runModel(p, sink)
        .then(function (full) {
          if (stalled || g !== gen) return;
          clearTimeout(WATCH);
          acc = full || acc;
          /* a route can answer 200 with an empty body: that is a lost call, not an empty answer.
             run the same call once more silently before telling him anything */
          if (!acc.trim()) {
            if (!retried) {
              retried = true; gen++; acc = ''; paras = 0; setAns(d, ''); jkState('read');
              armWatch(45000); attempt(); return;
            }
            /* the model came back empty twice: a passage in hand still beats an error box,
               so say the answer did not come through and show the closest page with its citation */
            if (r && r.hits && r.hits.length && r.hits[0] && r.hits[0].c && String(r.hits[0].c.t || "").trim()) {
              var eh = r.hits[0];
              setAns(d, '<div class="jk-note">' + esc(T().errHeld) + '</div>' + pageAnsHTML(eh));
              addSources(d, [eh], eh.c.t);
              HISTORY.push({ q: q, a: "page " + eh.c.p });
              memTurn(q, eh.c.id, eh.c.p, bookName(eh.c.id));
              saveHist();
              done(); return;
            }
            showErr(d, T().errEmpty, true); return;
          }
          var nopeHit = norm(acc).indexOf(norm(NOPE)) >= 0 || acc.indexOf("\u0645\u0634 \u0645\u0648\u062c\u0648\u062f \u0641\u064a \u0627\u0644\u0643\u062a\u0628") >= 0;
          if (nopeHit && !mcq) { showNope(d); return; }
          face("happy");
          /* the passage the answer stands on, named by the model that read all of them: ranking
             alone put a page that merely mentions the topic above the page that answers it */
          var um = acc.match(/\[\[\s*p?(\d{1,2})\s*\]\]/i);
          if (um) {
            var ui = parseInt(um[1], 10) - 1;
            if (ui > 0 && ui < r.hits.length) {
              var uh = r.hits[ui];
              r.hits = [uh].concat(r.hits.filter(function (x, ix) { return ix !== ui; }));
            }
            acc = acc.replace(um[0], "").replace(/\s+$/, "");
          }
          acc = deCite(acc);
          setAns(d, fmt(acc));
          if (att) showAttachment(d, att);
          if (guess && T().guessCheck) {
            var gn = document.createElement("div");
            gn.className = "jk-note jk-mem";
            gn.textContent = T().guessCheck;
            bubble(d).insertBefore(gn, bubble(d).firstChild);
          }
          prependReact(d, reactLine(q, r, { follow: fu }));
          addSources(d, r.hits, acc, r.df); addFollow(d); addAskBack(d, r.hits);
          var cf = cardFace(); if (cf) cf.classList.remove("jk-live");
          face("celebrate");
          HISTORY.push({ q: q, a: acc });
          memTurn(q, r.hits[0].c.id, r.hits[0].c.p, bookName(r.hits[0].c.id));
          saveHist();
          LAST = { hits: r.hits, total: r.total };
          if (!att && !fu && !mcq && !page && r.hits && r.hits.length) {
            ansPut(current + "|" + norm(q), {
              t: acc, ts: Date.now(),
              h: r.hits.slice(0, 4).map(function (x) { return { c: { id: x.c.id, p: x.c.p, t: x.c.t }, score: x.score }; })
            });
          }
        })
        .catch(function (e) {
          if (stalled || g !== gen) return;
          var st = e && e.status;
          if (st === 429) showErr(d, T().errLimit, false);
          else if (st === 400 || st === 403) showErr(d, T().errKey, false);
          else if (st >= 500) showErr(d, T().errBusy, true);
          else showErr(d, T().errNet, true);
        })
        .then(function () { if (!stalled && g === gen) done(); });
      }
      armWatch(45000);
      attempt();
    }).catch(function (e) {
      try { console.error("ASKFAIL", e && e.message, e && e.status); } catch (x) {}
      /* a passage in hand beats an error box: say the answer did not come through, then show
         the closest page with its citation, in the language of the question */
      if (got && got.length && got[0] && got[0].c && String(got[0].c.t || "").trim()) {
        var hh = got[0];
        setAns(d, '<div class="jk-note">' + esc(T().errHeld) + '</div>' + pageAnsHTML(hh));
        addSources(d, [hh], hh.c.t);
        HISTORY.push({ q: q, a: "page " + hh.c.p });
        memTurn(q, hh.c.id, hh.c.p, bookName(hh.c.id));
        saveHist();
        done(); return;
      }
      var m = T().errBooks;
      if (e && e.nosignin) m = T().errSign;
      else if (e && e.message === "nofn") m = T().errSetup;
      else if (e && e.status) m = String(T().errFn).replace("%S", "HTTP " + e.status);
      else if (e && e.message === "Failed to fetch") m = T().errFn.replace("%S", "network");
      showErr(d, m, true); done();
    });
  }

  function renderChips() {
    /* a book can sit in the index and be searched without taking a chip: "hidden" keeps it
       out of the picker only, so an answer can still come from it and cite its page */
    var subs = ((INDEX && INDEX.subjects) || []).filter(function (s) { return !s.hidden; });
    /* the chip labels stay in one language, English, like the subject names, even when the
       panel around them is Arabic */
    var all = [{ id: "all", name: "All subjects" }].concat(subs);
    elChips.innerHTML = "";
    all.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "atl-chip"; b.textContent = subName(s.id, s.name);
      b.setAttribute("aria-pressed", s.id === current ? "true" : "false");
      b.onclick = function () {
        current = s.id;
        Array.prototype.forEach.call(elChips.children, function (c) { c.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
      };
      elChips.appendChild(b);
    });
  }

  /* ---------- boot ---------- */
  function watchTabs() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      if (!document.querySelector('.atl-tabs [data-ask]')) addTab();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* the site-wide circle controller (jack-site.js) needs to open and close him */
  window.__atlAsk = { open: open, close: close, fab: function () { return fab; } };

  function boot() {
    loadHist();
    addTab();
    buildFab();
    watchTabs();
    buildScreen();
    loadJSON("books/index.json?v=" + INDEXVER).then(function (d) {
      INDEX = d; renderChips();
      idbPrune();
      /* with the function answering, the books stay on the server: nothing is downloaded to
         the device unless the function itself cannot be reached */
      if (offlineMode()) warmBooks();
      if (PENDING) {
        var p = PENDING; PENDING = null;
        if (p.att) { ATTACH = p.att; showAttachChip(); }
        elQ.value = p.q || "";
        setTimeout(function () { ask(); }, 60);
      }
      var n = (d.subjects || []).length;
      elMeta.textContent = n ? String(T().meta).replace("%N", n) : T().noBooks;
      if (/[?&]ask=1/.test(location.search)) { open(); }
      var q0 = new URLSearchParams(location.search).get("q");
      if (q0) { open(); elQ.value = q0; ask(); }
    }).catch(function (e) {
      try { console.error("BOOTFAIL", e && e.message, e && e.stack); } catch (x) {}
      INDEX = null; renderChips();
      elMeta.textContent = T().noBooks;
      if (/[?&]ask=1/.test(location.search)) open();
    });
  }
  window.ATLASK = { open: open, close: function () { try { close(); } catch (e) {} }, ready: ready };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
