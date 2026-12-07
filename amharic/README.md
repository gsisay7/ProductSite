# Amharic in 30 Days (Day 1 build)

A mobile-first web app for adult beginners. Static files only, with no build step.

## Run it
Open `index.html` in a browser, or serve the folder:

    cd amharic && python3 -m http.server 8000   # then open http://localhost:8000

## Files
- `content/amharic-content.js` holds **all Amharic content**, including phrases, Fidel families, the culture note and practice items. Every entry has `verified: false`.
- `app.js` holds the UI and logic (no Amharic in it).
- `styles.css` holds the styles (Noto Sans Ethiopic via Google Fonts).
- `audio/d01/` is where the recordings go. See the README there for filenames.
- `tools/validate-content.js` checks the content (run `node amharic/tools/validate-content.js`).

## Reviewing
Open `#/content-review` in the app to see every entry, its verified flag and whether its audio exists.

## Progress storage
Progress, streaks and the review deck are saved in `localStorage` (key `amharic30.v1`) on the learner's device.
