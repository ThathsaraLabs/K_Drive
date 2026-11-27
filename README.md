# Road Nuri · 누리

A browser-based study platform for South Korea's written driving licence test. Open `index.html` directly or serve this folder with `python -m http.server 8000`.

- The included 100-question bank supports English, Sinhala and Korean.
- The free Sinhala course includes five YouTube lessons and saves the last selected lesson and completion status in the current browser. For embedded playback, run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open `http://127.0.0.1:8000/#course`. Opening `index.html` directly shows a **Watch on YouTube** button in place of the embedded player.
- Daily practice draws 10 questions and gives immediate feedback. The bank supports search, bookmarks and retrying mistakes.
- The practice mock draws 40 questions at random, runs for 40 minutes and scores all questions equally. Class 1 and Class 2 use the 70% and 60% thresholds respectively.
- Progress, bookmarks, preferences and active sessions are stored in the current browser. Sessions resume with the original mock deadline.

The bundled question bank is study material. For current rules, exam languages, and application steps use the [KoROAD written test guide](https://www.safedriving.or.kr/enGuide/selectEnGuide05.do?language=en).

After editing Tailwind utility classes, run `npm ci` and `npm run build:css` from this folder. The generated stylesheet is committed so the site can run directly on a static host.
