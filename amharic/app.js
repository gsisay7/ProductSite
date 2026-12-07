/*
 * Amharic in 30 Days: UI and logic.
 * Contains no Amharic text. All content comes from window.AMHARIC_CONTENT
 * (content/amharic-content.js).
 */
(function () {
  "use strict";

  const C = window.AMHARIC_CONTENT;
  const TOTAL_DAYS = 30;
  const STORE_KEY = "amharic30.v1";
  const PUNCT = /[\s?!.,፣።፧፤]/g;
  const ORDER_NAMES = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th"];

  const app = document.getElementById("app");

  // ---------- Helpers ----------
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const uniq = (arr) => [...new Set(arr)];
  const strip = (s) => s.replace(PUNCT, "");

  function localDate(d = new Date()) {
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  }
  function addDays(dateStr, n) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return localDate(new Date(y, m - 1, d + n));
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------- Content indexes ----------
  const glyphInfo = new Map(); // glyph -> { family, order(0-6), sound }
  for (const f of C.families) {
    f.glyphs.forEach((g, i) => glyphInfo.set(g, { family: f, order: i, sound: f.sounds[i] }));
  }
  const getDay = (n) => C.days.find((d) => d.day === n);
  const phraseById = new Map();
  for (const d of C.days) for (const p of d.phrases) phraseById.set(p.id, { ...p, day: d.day });

  function dayWords(day) {
    const out = [];
    for (const p of day.phrases) for (const w of p.words) if (!out.some((o) => o.fidel === w.fidel)) out.push(w);
    return out;
  }
  // Characters used in a day's phrases, in order of first appearance.
  function dayChars(day) {
    return uniq(day.phrases.flatMap((p) => [...strip(p.fidel)])).filter((c) => glyphInfo.has(c));
  }
  // Characters introduced in earlier days (so later days only introduce new ones).
  function charsBefore(dayNum) {
    return new Set(C.days.filter((d) => d.day < dayNum).flatMap(dayChars));
  }

  // ---------- Persistence ----------
  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.v === 1) return s;
    } catch (e) { /* ignore */ }
    return { v: 1, days: {}, srs: {}, streak: { count: 0, last: null }, history: [] };
  }
  let state = loadState();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast("Progress could not be saved on this device."); }
  }
  function dayState(n) {
    return (state.days[n] = state.days[n] || { lesson: false, script: false, practice: false, best: null });
  }

  function recordActivity() {
    const today = localDate();
    const s = state.streak;
    if (s.last === today) return;
    s.count = s.last === addDays(today, -1) ? s.count + 1 : 1;
    s.last = today;
    if (!state.history.includes(today)) state.history.push(today);
    save();
  }
  function currentStreak() {
    const s = state.streak;
    const today = localDate();
    if (s.last === today || s.last === addDays(today, -1)) return s.count;
    return 0;
  }
  function renderStreak() {
    const n = currentStreak();
    const doneToday = state.streak.last === localDate();
    document.getElementById("streak").innerHTML =
      `<b>${n}</b> day streak${doneToday ? " · done today" : ""}`;
  }

  // ---------- Spaced repetition (SM-2, simplified) ----------
  // grade: 0 again, 1 hard, 2 good, 3 easy
  function schedule(id, grade) {
    const today = localDate();
    const c = state.srs[id] || { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today, added: today };
    if (grade === 0) {
      c.reps = 0; c.lapses++; c.interval = 0; c.ease = Math.max(1.3, c.ease - 0.2);
    } else {
      if (grade === 1) { c.interval = Math.max(1, Math.round(c.interval * 1.2)); c.ease = Math.max(1.3, c.ease - 0.15); }
      else {
        c.interval = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.interval * c.ease);
        if (grade === 3) { c.interval = Math.round(c.interval * 1.3) + 1; c.ease += 0.15; }
      }
      c.reps++;
    }
    c.due = addDays(today, c.interval);
    state.srs[id] = c;
  }
  function previewInterval(id, grade) {
    const saved = state.srs[id] ? { ...state.srs[id] } : undefined;
    schedule(id, grade);
    const iv = state.srs[id].interval;
    if (saved) state.srs[id] = saved; else delete state.srs[id];
    return iv === 0 ? "now" : iv === 1 ? "1 day" : `${iv} days`;
  }
  const dueCards = () => Object.entries(state.srs).filter(([, c]) => c.due <= localDate()).map(([id]) => id);
  const cardRef = (id) => {
    const [kind, ref] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
    return { kind, ref };
  };

  // ---------- Audio (recordings only; never synthetic) ----------
  const audioCache = new Map(); // file -> Promise<boolean>
  function probeAudio(file) {
    if (!file) return Promise.resolve(false);
    if (!audioCache.has(file)) {
      audioCache.set(file, new Promise((resolve) => {
        const a = new Audio();
        const done = (ok) => { clearTimeout(t); a.onloadedmetadata = a.onerror = null; resolve(ok); };
        const t = setTimeout(() => done(false), 4000);
        a.preload = "metadata";
        a.onloadedmetadata = () => done(true);
        a.onerror = () => done(false);
        a.src = file;
      }));
    }
    return audioCache.get(file);
  }
  let currentAudio = null;
  async function playAudio(file) {
    if (!(await probeAudio(file))) { toast("Recording not added yet."); return false; }
    if (currentAudio) currentAudio.pause();
    currentAudio = new Audio(file);
    try { await currentAudio.play(); return true; } catch (e) { return false; }
  }
  const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
  function playButton(file, big) {
    return `<button class="play${big ? " big" : ""}" data-audio="${esc(file)}" aria-label="Play recording">${PLAY_SVG}</button>`;
  }
  // After rendering, mark play buttons whose file is missing.
  function hydrateAudio(root) {
    root.querySelectorAll("[data-audio]").forEach(async (btn) => {
      const ok = await probeAudio(btn.dataset.audio);
      if (!ok) {
        btn.classList.add("missing");
        btn.setAttribute("aria-label", "Recording pending");
        if (!btn.nextElementSibling || !btn.nextElementSibling.classList.contains("pending")) {
          btn.insertAdjacentHTML("afterend", '<div class="pending">Recording pending</div>');
        }
      }
    });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-audio]");
    if (b) playAudio(b.dataset.audio);
  });

  // ---------- Router ----------
  const routes = [
    [/^#?\/?$/, renderHome],
    [/^#\/day\/(\d+)$/, (m) => renderLesson(+m[1])],
    [/^#\/day\/(\d+)\/script$/, (m) => renderScript(+m[1])],
    [/^#\/day\/(\d+)\/practice$/, (m) => renderPractice(+m[1])],
    [/^#\/review$/, renderReview],
    [/^#\/content-review$/, renderContentReview],
  ];
  function route() {
    if (currentAudio) currentAudio.pause();
    const h = location.hash || "#/";
    for (const [re, fn] of routes) {
      const m = h.match(re);
      if (m) { fn(m); renderStreak(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); return; }
    }
    location.hash = "#/";
  }
  window.addEventListener("hashchange", route);

  function notBuilt(n) {
    app.innerHTML = `<h1>Day ${n}</h1><p class="muted">This day hasn't been built yet.</p><a class="btn" href="#/">Back home</a>`;
  }

  // ---------- Home ----------
  function renderHome() {
    const built = C.days.map((d) => d.day);
    const next = C.days.find((d) => !dayState(d.day).practice) || C.days[C.days.length - 1];
    const ds = dayState(next.day);
    const completed = C.days.filter((d) => dayState(d.day).practice).length;
    const phrasesLearned = Object.keys(state.srs).filter((k) => k.startsWith("phrase:")).length;
    const charsLearned = Object.keys(state.srs).filter((k) => k.startsWith("char:")).length;
    const due = dueCards().length;
    const step = (href, label, done, meta) =>
      `<li class="${done ? "done" : ""}"><a href="${href}"><span class="dot">${done ? "✓" : ""}</span>${label}<span class="meta">${meta}</span></a></li>`;

    app.innerHTML = `
      <div class="kicker">Day ${next.day} of ${TOTAL_DAYS}</div>
      <h1>${esc(next.title)}</h1>
      <p class="muted">${esc(next.scenario.goal)}</p>
      <div class="card">
        <ul class="steps" style="margin:0">
          ${step(`#/day/${next.day}`, "Phrases &amp; culture note", ds.lesson, `${next.phrases.length} phrases`)}
          ${step(`#/day/${next.day}/script`, "Script", ds.script, `${dayChars(next).filter((c) => !charsBefore(next.day).has(c)).length} characters`)}
          ${step(`#/day/${next.day}/practice`, "Practice", ds.practice, ds.best != null ? `best ${ds.best}%` : "about 4 min")}
        </ul>
      </div>
      <a class="btn primary block" href="${!ds.lesson ? `#/day/${next.day}` : !ds.script ? `#/day/${next.day}/script` : `#/day/${next.day}/practice`}">
        ${ds.practice ? "Practice again" : ds.lesson ? "Continue" : "Start today's lesson"}
      </a>

      <div class="stats">
        <div class="stat"><b>${completed}/${TOTAL_DAYS}</b><span>days</span></div>
        <div class="stat"><b>${phrasesLearned}</b><span>phrases</span></div>
        <div class="stat"><b>${charsLearned}</b><span>characters</span></div>
      </div>
      <div class="bar" aria-hidden="true"><i style="width:${(completed / TOTAL_DAYS) * 100}%"></i></div>

      <h2>Review</h2>
      <div class="card">
        ${state.srs && Object.keys(state.srs).length === 0
          ? `<p class="muted" style="margin:0">Finish a practice set to start reviewing. Phrases and characters come back just before you'd forget them.</p>`
          : `<p style="margin:0 0 12px">${due ? `<b>${due}</b> card${due === 1 ? "" : "s"} due` : "Nothing due right now."}</p>
             <a class="btn block${due ? " primary" : ""}" href="#/review">${due ? "Review now" : "Open review"}</a>`}
      </div>

      <h2>Course</h2>
      ${Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1).slice(0, 6).map((n) => {
        const d = getDay(n);
        if (!d) return `<div class="later"><span>Day ${n}</span><span>Not built yet</span></div>`;
        return `<div class="later"><a href="#/day/${n}">Day ${n} · ${esc(d.title)}</a><span>${dayState(n).practice ? "Done" : ""}</span></div>`;
      }).join("")}
      <p class="small muted" style="margin-top:24px">Built: day${built.length > 1 ? "s" : ""} ${built.join(", ")}. <a href="#/content-review">Content review</a></p>
    `;
  }

  // ---------- Lesson ----------
  function renderLesson(n) {
    const day = getDay(n);
    if (!day) return notBuilt(n);
    const note = day.cultureNote;
    app.innerHTML = `
      <div class="kicker">Day ${n} · Phrases</div>
      <h1>${esc(day.title)}</h1>
      <div class="card quiet">
        <p>${esc(day.scenario.setting)}</p>
        <p class="muted" style="margin:0"><b>Goal:</b> ${esc(day.scenario.goal)}</p>
      </div>
      ${day.phrases.map((p, i) => `
        <section class="card phrase" aria-label="Phrase ${i + 1}">
          <div class="phrase-head">
            <div>
              <div class="fidel" lang="am">${esc(p.fidel)}</div>
              <div class="tr">${esc(p.translit)}</div>
              <div class="en">${esc(p.english)}${p.register === "formal" ? '<span class="chip">formal</span>' : ""}</div>
            </div>
            <div>${playButton(p.audio.file)}</div>
          </div>
          <details>
            <summary>Word by word</summary>
            <ul class="wbw">
              ${p.words.map((w) => `<li><span class="eth" lang="am">${esc(w.fidel)}</span><span class="muted">${esc(w.translit)}</span><span>${esc(w.gloss)}</span></li>`).join("")}
            </ul>
            <p class="small muted">Literally: “${esc(p.literal)}”</p>
            <p class="small" style="margin:0">${esc(p.usage)}</p>
          </details>
        </section>`).join("")}

      <h2>Culture note</h2>
      <section class="card note">
        <h3>${esc(note.title)}</h3>
        ${note.body.map((b) => `<p>${esc(b)}</p>`).join("")}
      </section>

      <div class="actions"><a class="btn primary block" id="next" href="#/day/${n}/script">Continue to script</a></div>
    `;
    hydrateAudio(app);
    document.getElementById("next").addEventListener("click", () => { dayState(n).lesson = true; save(); });
  }

  // ---------- Script track ----------
  function renderScript(n) {
    const day = getDay(n);
    if (!day) return notBuilt(n);
    const seen = charsBefore(n);
    const chars = dayChars(day).filter((c) => !seen.has(c));
    const newSet = new Set(chars);
    const families = uniq(chars.map((c) => glyphInfo.get(c).family));
    const words = dayWords(day);

    app.innerHTML = `
      <div class="kicker">Day ${n} · Script</div>
      <h1>Today's characters</h1>
      <p>Each Fidel character is a consonant plus a vowel. A family is one consonant in seven vowel <i>orders</i>, and the vowel is shown by a small change to the base shape.</p>
      <p class="muted small">Today's phrases use <b>${chars.length}</b> characters from <b>${families.length}</b> families. Learn the <span class="chip" style="margin:0">highlighted</span> ones. The rest of each grid is there for reference only. Tap a cell to see where it appears.</p>
      <div class="legend" aria-hidden="true">${ORDER_NAMES.map((o, i) => `<span>${o}<br>${["e", "u", "i", "a", "ē", "(i)", "o"][i]}</span>`).join("")}</div>
      ${families.map((f) => {
        const famWords = words.filter((w) => [...w.fidel].some((ch) => newSet.has(ch) && glyphInfo.get(ch).family === f));
        return `
        <section class="card family" data-fam="${esc(f.id)}">
          <div class="family-head"><span class="eth" lang="am">${esc(f.base)}</span><b>${esc(f.consonant)}</b><span class="muted small">${esc(f.note)}</span></div>
          <div class="grid">
            ${f.glyphs.map((g, i) => `
              <button class="cell${newSet.has(g) ? " used" : ""}" data-g="${esc(g)}" aria-label="${esc(f.sounds[i])}, ${ORDER_NAMES[i]} order${newSet.has(g) ? ", used today" : ""}">
                <span class="g" lang="am">${esc(g)}</span><span class="s">${esc(f.sounds[i])}</span>
              </button>`).join("")}
          </div>
          <div class="examples" data-examples>${exampleLine(famWords, newSet, f)}</div>
        </section>`;
      }).join("")}
      <div class="actions"><a class="btn primary block" id="next" href="#/day/${n}/practice">Start practice</a></div>
    `;

    function exampleLine(ws, highlight, fam) {
      if (!ws.length) return "";
      return "In today's words: " + ws.map((w) =>
        `<span class="eth" lang="am">${[...w.fidel].map((ch) =>
          highlight.has(ch) && glyphInfo.get(ch).family === fam ? `<mark>${esc(ch)}</mark>` : esc(ch)).join("")}</span> <span>(${esc(w.translit)})</span>`
      ).join(", ");
    }

    app.querySelectorAll(".cell").forEach((cell) => cell.addEventListener("click", () => {
      const g = cell.dataset.g;
      const info = glyphInfo.get(g);
      const sec = cell.closest(".family");
      sec.querySelectorAll(".cell").forEach((c) => c.classList.toggle("sel", c === cell));
      const ws = words.filter((w) => w.fidel.includes(g));
      sec.querySelector("[data-examples]").innerHTML =
        `<b class="eth" lang="am" style="font-size:20px">${esc(g)}</b> = <b>${esc(info.sound)}</b> (${ORDER_NAMES[info.order]} order). ` +
        (ws.length ? exampleLine(ws, new Set([g]), info.family) : "Not in today's words. Shown for reference only.");
    }));
    document.getElementById("next").addEventListener("click", () => { dayState(n).script = true; save(); });
  }

  // ---------- Practice ----------
  function buildPracticeItems(day) {
    const pr = day.practice;
    const words = dayWords(day);
    const groups = {
      listen: shuffle(pr.listen).map((id) => ({ type: "listen", phrase: day.phrases.find((p) => p.id === id) })),
      word: shuffle(pr.readWords).map((f) => ({ type: "word", word: words.find((w) => w.fidel === f) })),
      char: shuffle(pr.readChars).map((g) => ({ type: "char", glyph: g })),
      build: pr.build.map((b) => ({ type: "build", item: b })),
    };
    // Interleave types so no two of the same kind sit together where avoidable.
    const order = ["char", "listen", "word", "build"];
    const out = [];
    while (order.some((k) => groups[k].length)) {
      for (const k of order) if (groups[k].length) out.push(groups[k].shift());
    }
    return out;
  }

  function renderPractice(n) {
    const day = getDay(n);
    if (!day) return notBuilt(n);
    const queue = buildPracticeItems(day);
    const total = queue.length;
    const firstTry = new Map(); // key -> correct?
    let done = 0;

    const keyOf = (it) => it.type + ":" + (it.phrase ? it.phrase.id : it.word ? it.word.fidel : it.glyph || it.item.id);

    function header() {
      return `
        <div class="kicker">Day ${n} · Practice</div>
        <div class="progress"><div class="bar"><i style="width:${(done / total) * 100}%"></i></div><span>${done}/${total}</span></div>`;
    }

    function next() {
      if (!queue.length) return finish();
      const it = queue.shift();
      ({ listen: listenItem, word: wordItem, char: charItem, build: buildItem })[it.type](it);
    }

    // Called once an item has been answered.
    function answered(it, correct, feedbackHtml) {
      const k = keyOf(it);
      if (!firstTry.has(k)) firstTry.set(k, correct);
      if (correct) done++;
      else queue.push(it); // retry later in the set
      const fb = document.createElement("div");
      fb.className = "feedback " + (correct ? "ok" : "bad");
      fb.setAttribute("role", "status");
      fb.innerHTML = `<b>${correct ? "Correct" : "Not quite"}</b>${feedbackHtml ? `<div class="detail">${feedbackHtml}</div>` : ""}`;
      const actions = document.createElement("div");
      actions.className = "actions";
      actions.innerHTML = `<button class="btn primary block">${correct ? "Continue" : "Got it, I'll see it again"}</button>`;
      app.querySelector("[data-body]").append(fb, actions);
      const btn = actions.querySelector("button");
      btn.focus();
      btn.addEventListener("click", next);
    }

    function choice(it, promptHtml, options, correctValue, feedbackHtml, labelFn = esc, optClass = "") {
      app.innerHTML = `${header()}<div data-body>${promptHtml}<div class="options">${options.map((o) =>
        `<button class="opt ${optClass}" data-v="${esc(o)}">${labelFn(o)}</button>`).join("")}</div></div>`;
      hydrateAudio(app);
      app.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
        const ok = b.dataset.v === correctValue;
        app.querySelectorAll(".opt").forEach((x) => {
          x.disabled = true;
          if (x.dataset.v === correctValue) x.classList.add("correct");
        });
        if (!ok) b.classList.add("wrong");
        answered(it, ok, feedbackHtml);
      }));
    }

    function pickDistractors(correct, pool, k = 3) {
      return shuffle(uniq(pool).filter((x) => x !== correct)).slice(0, k);
    }

    async function listenItem(it) {
      const p = it.phrase;
      const hasAudio = await probeAudio(p.audio.file);
      const prompt = hasAudio
        ? `<div class="card prompt"><p class="muted">Listen and choose the meaning</p>${playButton(p.audio.file, true)}</div>`
        : `<div class="card prompt"><p class="muted">Choose the meaning</p><div class="tr">${esc(p.translit)}</div>
             <p class="fallback">The recording for this phrase hasn't been added yet, so you're reading the transliteration instead. This becomes a listening question once the audio file is in place.</p></div>`;
      const options = shuffle([p.english, ...pickDistractors(p.english, day.phrases.map((x) => x.english))]);
      choice(it, prompt, options, p.english,
        `<span class="eth" lang="am">${esc(p.fidel)}</span> · ${esc(p.translit)} · ${esc(p.english)}`);
      if (hasAudio) playAudio(p.audio.file);
    }

    function wordItem(it) {
      const w = it.word;
      const pool = dayWords(day).map((x) => x.translit);
      const options = shuffle([w.translit, ...pickDistractors(w.translit, pool)]);
      choice(it,
        `<div class="card prompt"><p class="muted">How do you read this word?</p><div class="big-eth" lang="am">${esc(w.fidel)}</div></div>`,
        options, w.translit, `${esc(w.translit)} means “${esc(w.gloss)}”.`);
    }

    function charItem(it) {
      const g = it.glyph;
      const info = glyphInfo.get(g);
      const fam = info.family;
      // Distractors: same consonant with other vowels + same vowel with other consonants.
      const sameFam = shuffle(fam.sounds.filter((s, i) => i !== info.order && s !== info.sound)).slice(0, 2);
      const sameOrder = shuffle(C.families.filter((f) => f !== fam).map((f) => f.sounds[info.order]))
        .filter((s) => s !== info.sound && !sameFam.includes(s)).slice(0, 1);
      const options = shuffle(uniq([info.sound, ...sameFam, ...sameOrder]));
      choice(it,
        `<div class="card prompt"><p class="muted">What sound is this character?</p><div class="huge-eth" lang="am">${esc(g)}</div></div>`,
        options, info.sound,
        `<span class="eth" lang="am">${esc(g)}</span> = ${esc(info.sound)}: ${esc(fam.consonant)} + ${ORDER_NAMES[info.order]}-order vowel.`);
    }

    function buildItem(it) {
      const b = it.item;
      const tiles = shuffle([...b.answer, ...b.distractors].map((t, i) => ({ t, i })));
      const picked = [];
      app.innerHTML = `${header()}<div data-body>
        <div class="card quiet" style="text-align:center"><p class="muted" style="margin:0">Build the sentence</p><p style="font-size:19px;margin:6px 0 0"><b>${esc(b.english)}</b></p></div>
        <div class="answer-zone empty" aria-label="Your sentence" data-zone></div>
        <div class="bank" data-bank>${tiles.map((x) => `<button class="tile" data-i="${x.i}" lang="am">${esc(x.t)}</button>`).join("")}</div>
        <div class="actions"><button class="btn primary block" data-check disabled>Check</button></div>
      </div>`;
      const zone = app.querySelector("[data-zone]");
      const bank = app.querySelector("[data-bank]");
      const check = app.querySelector("[data-check]");
      const all = [...b.answer, ...b.distractors];
      function draw() {
        zone.classList.toggle("empty", picked.length === 0);
        zone.innerHTML = picked.map((i) => `<button class="tile" data-i="${i}" lang="am">${esc(all[i])}</button>`).join("");
        bank.querySelectorAll(".tile").forEach((t) => t.classList.toggle("used", picked.includes(+t.dataset.i)));
        check.disabled = picked.length === 0;
      }
      bank.addEventListener("click", (e) => {
        const t = e.target.closest(".tile");
        if (!t || t.classList.contains("used")) return;
        picked.push(+t.dataset.i); draw();
      });
      zone.addEventListener("click", (e) => {
        const t = e.target.closest(".tile");
        if (!t) return;
        picked.splice(picked.indexOf(+t.dataset.i), 1); draw();
      });
      check.addEventListener("click", () => {
        const given = picked.map((i) => strip(all[i])).join(" ");
        const want = b.answer.map(strip).join(" ");
        const ok = given === want;
        zone.classList.add(ok ? "correct" : "wrong");
        zone.querySelectorAll(".tile").forEach((t) => (t.disabled = true));
        bank.querySelectorAll(".tile").forEach((t) => (t.disabled = true));
        check.closest(".actions").remove();
        const tr = b.answer.map((t) => {
          const w = dayWords(day).find((x) => x.fidel === strip(t));
          if (w) return w.translit;
          const p = day.phrases.find((x) => strip(x.fidel) === strip(t));
          return p ? p.translit.replace(/[?]/g, "") : "";
        }).join(" ");
        answered(it, ok, `<span class="eth" lang="am">${esc(b.answer.join(" "))}</span><br>${esc(tr)}`);
      });
    }

    function finish() {
      const items = [...firstTry.values()];
      const score = Math.round((items.filter(Boolean).length / items.length) * 100);
      const ds = dayState(n);
      ds.practice = true;
      ds.lesson = true;
      ds.script = true;
      ds.best = Math.max(ds.best || 0, score);

      // Seed / update spaced-repetition cards from first-try results.
      const missedPhrases = new Set();
      const missedChars = new Set();
      for (const [k, ok] of firstTry) {
        if (ok) continue;
        if (k.startsWith("listen:")) missedPhrases.add(k.slice(7));
        if (k.startsWith("char:")) missedChars.add(k.slice(5));
        if (k.startsWith("word:")) [...k.slice(5)].forEach((c) => missedChars.add(c));
      }
      for (const p of day.phrases) {
        const id = "phrase:" + p.id;
        if (!state.srs[id] || missedPhrases.has(p.id)) schedule(id, missedPhrases.has(p.id) ? 0 : 2);
      }
      const seen = charsBefore(n);
      for (const c of dayChars(day).filter((c) => !seen.has(c))) {
        const id = "char:" + c;
        if (!state.srs[id] || missedChars.has(c)) schedule(id, missedChars.has(c) ? 0 : 2);
      }
      save();
      recordActivity();
      renderStreak();
      const dueNow = dueCards().length;

      app.innerHTML = `
        <div class="kicker">Day ${n} · Practice complete</div>
        <h1>${score >= 80 ? "Well done." : "Good work. Keep going."}</h1>
        <div class="stats">
          <div class="stat"><b>${score}%</b><span>first try</span></div>
          <div class="stat"><b>${day.phrases.length}</b><span>phrases</span></div>
          <div class="stat"><b>${currentStreak()}</b><span>day streak</span></div>
        </div>
        <p>Today's phrases and characters are now in your review deck. ${dueNow
          ? `${dueNow} item${dueNow === 1 ? " you missed is" : "s you missed are"} due again today.`
          : "They'll come back tomorrow."}</p>
        <div class="card note small">
          <b>Try it for real:</b> next time you see an elder, greet them with the formal phrases. Say the whole exchange out loud a few times today.
        </div>
        <div class="actions" style="display:grid;gap:10px">
          ${dueNow ? `<a class="btn primary block" href="#/review">Review missed items</a>` : ""}
          <a class="btn block${dueNow ? "" : " primary"}" href="#/">Done</a>
        </div>`;
    }

    next();
  }

  // ---------- Review ----------
  function renderReview() {
    const ids = shuffle(dueCards());
    let reviewed = 0;
    if (!Object.keys(state.srs).length) {
      app.innerHTML = `<div class="kicker">Review</div><h1>Nothing to review yet</h1><p class="muted">Finish a practice set first.</p><a class="btn" href="#/">Back</a>`;
      return;
    }
    function next() {
      const id = ids.shift();
      if (!id) {
        if (reviewed) { recordActivity(); renderStreak(); }
        const upcoming = Object.values(state.srs).map((c) => c.due).sort()[0];
        app.innerHTML = `<div class="kicker">Review</div><h1>${reviewed ? "Review done." : "All caught up."}</h1>
          <p class="muted">${reviewed ? `${reviewed} card${reviewed === 1 ? "" : "s"} reviewed. ` : ""}Next review: ${upcoming <= localDate() ? "today" : esc(upcoming)}.</p>
          <a class="btn primary block" href="#/">Home</a>`;
        return;
      }
      const { kind, ref } = cardRef(id);
      let front, back;
      if (kind === "phrase") {
        const p = phraseById.get(ref);
        if (!p) { delete state.srs[id]; save(); return next(); }
        front = `<div class="big-eth" lang="am" style="font-family:var(--font-eth);font-size:36px">${esc(p.fidel)}</div>${playButton(p.audio.file)}`;
        back = `<div class="tr" style="font-size:19px;color:var(--accent)">${esc(p.translit)}</div><div>${esc(p.english)}</div>`;
      } else {
        const info = glyphInfo.get(ref);
        if (!info) { delete state.srs[id]; save(); return next(); }
        front = `<div class="huge-eth" lang="am" style="font-family:var(--font-eth);font-size:84px;line-height:1.1">${esc(ref)}</div>`;
        back = `<div style="font-size:22px"><b>${esc(info.sound)}</b></div><div class="muted small">${esc(info.family.consonant)} family, ${ORDER_NAMES[info.order]} order</div>`;
      }
      app.innerHTML = `
        <div class="kicker">Review · ${ids.length + 1} left</div>
        <div class="card flash">
          <p class="muted small" style="margin:0">${kind === "phrase" ? "What does this mean? Say it aloud." : "What sound is this?"}</p>
          ${front}
          <div data-back hidden>${back}</div>
        </div>
        <div class="actions" data-actions><button class="btn primary block" data-reveal>Show answer</button></div>`;
      hydrateAudio(app);
      app.querySelector("[data-reveal]").addEventListener("click", () => {
        app.querySelector("[data-back]").hidden = false;
        const labels = ["Again", "Hard", "Good", "Easy"];
        const acts = app.querySelector("[data-actions]");
        acts.innerHTML = `<div class="grades">${labels.map((l, g) =>
          `<button class="btn${g === 2 ? " primary" : ""}" data-g="${g}">${l}<small>${previewInterval(id, g)}</small></button>`).join("")}</div>`;
        acts.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => {
          const g = +b.dataset.g;
          schedule(id, g);
          save();
          reviewed++;
          if (g === 0) ids.push(id);
          next();
        }));
        acts.querySelector('[data-g="2"]').focus();
      });
    }
    next();
  }

  // ---------- Content review (for the native-speaker reviewer) ----------
  function renderContentReview() {
    const flag = (v) => `<span class="flag ${v ? "yes" : "no"}">${v ? "verified" : "unverified"}</span>`;
    let total = 0, verified = 0;
    const count = (v) => { total++; if (v) verified++; return flag(v); };
    const body = C.days.map((d) => `
      <h2>Day ${d.day}: ${esc(d.title)} ${count(d.verified)}</h2>
      ${d.phrases.map((p) => `
        <div class="cr-entry">
          <div><span class="eth" lang="am">${esc(p.fidel)}</span> ${count(p.verified)} <span class="muted" data-audiostat="${esc(p.audio.file)}"></span></div>
          <div>${esc(p.translit)} · ${esc(p.english)} · lit. “${esc(p.literal)}” · ${esc(p.register)}</div>
          <div class="muted">${esc(p.usage)}</div>
          ${p.words.map((w) => `<div class="small">↳ <span class="eth" lang="am" style="font-size:16px">${esc(w.fidel)}</span> ${esc(w.translit)}: ${esc(w.gloss)} ${count(w.verified)}</div>`).join("")}
          <div class="small muted">Audio slot: <code>${esc(p.audio.file)}</code></div>
        </div>`).join("")}
      <div class="cr-entry"><b>Culture note: ${esc(d.cultureNote.title)}</b> ${count(d.cultureNote.verified)}
        ${d.cultureNote.body.map((b) => `<p class="small">${esc(b)}</p>`).join("")}</div>
      ${d.practice.build.map((b) => `<div class="cr-entry"><b>Build ${esc(b.id)}</b> ${count(b.verified)}<br>${esc(b.english)}<br>
        <span class="eth" lang="am">${esc(b.answer.join(" "))}</span><div class="small muted">Distractor tiles: <span class="eth" lang="am">${esc(b.distractors.join(" · "))}</span></div></div>`).join("")}
    `).join("");
    const fams = C.families.map((f) => `
      <div class="cr-entry"><b class="eth" lang="am">${esc(f.base)}</b> ${esc(f.consonant)} ${count(f.verified)}
        <div class="grid" style="margin-top:6px">${f.glyphs.map((g, i) => `<div class="cell" style="cursor:default"><span class="g" lang="am">${esc(g)}</span><span class="s">${esc(f.sounds[i])}</span></div>`).join("")}</div>
        ${f.note ? `<div class="small muted" style="margin-top:6px">${esc(f.note)}</div>` : ""}</div>`).join("");
    const scheme = `<div class="cr-entry"><b>Transliteration scheme</b> ${count(C.meta.transliteration.verified)}<p class="small">${esc(C.meta.transliteration.summary)}</p></div>`;

    app.innerHTML = `<div class="kicker">For reviewers</div><h1>Content review</h1>
      <p class="muted" data-summary></p>
      <p class="small">To approve an entry, set <code>verified: true</code> in <code>content/amharic-content.js</code>. To add a recording, put it at the audio path shown.</p>
      ${scheme}${body}<h2>Fidel families</h2>${fams}`;
    app.querySelector("[data-summary]").textContent = `${verified} of ${total} entries verified.`;
    app.querySelectorAll("[data-audiostat]").forEach(async (el) => {
      el.textContent = (await probeAudio(el.dataset.audiostat)) ? "· audio ✓" : "· audio missing";
    });
  }

  // ---------- Boot ----------
  if (!C || !Array.isArray(C.days)) {
    app.innerHTML = "<h1>Content failed to load</h1><p>Check content/amharic-content.js.</p>";
    return;
  }
  route();
})();
