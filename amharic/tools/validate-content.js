#!/usr/bin/env node
// Checks amharic-content.js for internal consistency.
// Usage: node amharic/tools/validate-content.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const file = path.join(__dirname, "..", "content", "amharic-content.js");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox);
const C = sandbox.window.AMHARIC_CONTENT;

const errors = [];
const warn = [];
const PUNCT = /[\s?!.,፣።፧፤]/g;

const glyphIndex = new Map();
for (const f of C.families) {
  if (f.glyphs.length !== 7 || f.sounds.length !== 7) errors.push(`family ${f.id}: needs 7 glyphs and 7 sounds`);
  const base = f.base.codePointAt(0);
  f.glyphs.forEach((g, i) => {
    if (g.codePointAt(0) !== base + i) errors.push(`family ${f.id}: glyph ${i + 1} '${g}' is not base+${i}`);
    glyphIndex.set(g, { family: f.id, order: i + 1 });
  });
  if (f.verified !== false && f.verified !== true) errors.push(`family ${f.id}: missing verified flag`);
}

const usedFamilies = new Set();
for (const d of C.days) {
  const ids = new Set();
  const words = new Set();
  const chars = new Set();
  for (const p of d.phrases) {
    if (ids.has(p.id)) errors.push(`${p.id}: duplicate id`);
    ids.add(p.id);
    if (typeof p.verified !== "boolean") errors.push(`${p.id}: missing verified flag`);
    if (!p.audio || !p.audio.file) errors.push(`${p.id}: missing audio slot`);
    const joined = p.words.map((w) => w.fidel).join("");
    if (joined !== p.fidel.replace(PUNCT, "")) errors.push(`${p.id}: words '${joined}' don't match phrase '${p.fidel}'`);
    for (const w of p.words) {
      if (typeof w.verified !== "boolean") errors.push(`${p.id} word ${w.fidel}: missing verified flag`);
      words.add(w.fidel);
    }
    for (const ch of p.fidel.replace(PUNCT, "")) {
      chars.add(ch);
      const g = glyphIndex.get(ch);
      if (!g) errors.push(`${p.id}: character '${ch}' has no family entry`);
      else usedFamilies.add(g.family);
    }
  }
  const pr = d.practice;
  for (const id of pr.listen) if (!ids.has(id)) errors.push(`day ${d.day} listen: unknown phrase ${id}`);
  for (const w of pr.readWords) if (!words.has(w)) errors.push(`day ${d.day} readWords: '${w}' is not a word of this day`);
  for (const c of pr.readChars) if (!chars.has(c)) errors.push(`day ${d.day} readChars: '${c}' is not used in this day's phrases`);
  const tileOk = (t) => {
    const bare = t.replace(PUNCT, "");
    return words.has(bare) || d.phrases.some((p) => p.fidel.replace(PUNCT, "") === bare);
  };
  for (const b of pr.build) {
    if (typeof b.verified !== "boolean") errors.push(`${b.id}: missing verified flag`);
    for (const t of [...b.answer, ...b.distractors]) if (!tileOk(t)) errors.push(`${b.id}: tile '${t}' is not taught this day`);
    for (const t of b.distractors) if (b.answer.includes(t)) errors.push(`${b.id}: distractor '${t}' is also in the answer`);
  }
  console.log(`Day ${d.day}: ${d.phrases.length} phrases, ${words.size} words, ${chars.size} distinct characters`);
}
for (const f of C.families) if (!usedFamilies.has(f.id)) warn.push(`family ${f.id} (${f.base}) is not used by any day`);

warn.forEach((w) => console.warn("warn:", w));
if (errors.length) {
  errors.forEach((e) => console.error("error:", e));
  process.exit(1);
}
console.log("Content OK");
