# ProductSite
Website for Product

## Little Learners (`toddler-learning/`)

A learning app for kids aged 2–6. It's plain HTML, CSS and JavaScript with no build step and no tracking, and it works offline once it has been opened.

- **Activities:** ABC, 123 (counting), Colors, Shapes, Animal sounds, and a Match memory game
- **Learn mode:** tap anything and it's said out loud. There are no wrong answers.
- **Play mode:** spoken questions, gentle "try again" on a wrong answer, a star for each right one, and a celebration every 5 stars
- **Levels:** Little (2–3) uses fewer items and 2 choices. Big (4–6) uses the full set and 4 choices.

**Run locally:** `cd toddler-learning && python3 -m http.server`, then open http://localhost:8000
**Host:** turn on GitHub Pages for this repo and open `/toddler-learning/`. On a tablet, use "Add to Home Screen" to get the full-screen app.

## Fidel Fun · ፊደል (`fidel/`)

A Fidel (Ge'ez/Amharic alphabet) app for young kids, also linked from Little Learners.

- **Learn (ፊደል):** all 34 letter families. Tap one to see its 7 forms and a picture word, and press 🎵 Sing to hear ሀ ሁ ሂ ሃ ሄ ህ ሆ.
- **Play (ጨዋታ):** "Find the same" works with no sound. "Listen & find" uses your recordings and never offers two letters that sound alike (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) as choices together.
- **Write (ጻፍ):** trace each letter with a finger.
- **Grown-ups (press and hold 🔒):** record your own voice for each letter and picture word, then save or restore a backup file. Most devices have no Amharic computer voice, so your recordings are what make the app talk.
- **Levels:** Little uses the first form of each family and 2 choices. Big uses all 238 forms and 4 choices, often with wrong answers from the same family.
- **Your words:** the picture words are in the `WORDS` list near the top of `fidel/index.html`. Edit them to match the words your family uses.
