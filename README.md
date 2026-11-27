# Road Nuri · 로드누리

A browser-based study platform for South Korea's written driving licence test. Open `index.html` directly or serve this folder with `python -m http.server 8000`.

- English and Korean practice use KoROAD’s [English](https://www.safedriving.or.kr/subExamBoard/selectSubExamBoardEngInfo.do?bbscttSn=1958&menuCd=MN-PO-1152) and [Korean](https://www.safedriving.or.kr/subExamBoard/selectSubExamBoardKor.do?bbscttSn=1955&menuCd=MN-PO-1151) automobile bank effective 30 November 2026, with question numbers, answer keys and figures attributed to the Korea Road Traffic Authority. Sinhala uses the original 100-question practice set.
- The free Sinhala course includes five YouTube lessons and saves the last selected lesson and completion status in the current browser. For embedded playback, run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open `http://127.0.0.1:8000/#course`. Opening `index.html` directly shows a **Watch on YouTube** button in place of the embedded player.
- Daily practice draws 10 questions and gives immediate feedback. The bank supports search, bookmarks and retrying mistakes.
- Use **Start from Question 1** to go through the selected bank in number order. The question-language selector changes the question and choices while keeping your answer selection. The Sinhala study set supports all three question languages. The expanded KoROAD bank uses its available English and Korean editions.
- The practice mock draws 40 questions at random, runs for 40 minutes and scores all questions equally. Class 1 and Class 2 use the 70% and 60% thresholds respectively. KoROAD video questions link to the agency’s site and are available in untimed practice.
- Progress, bookmarks, preferences and active sessions are stored in the current browser. Sessions resume with the original mock deadline.

The bundled question bank is study material. For current rules, exam languages, and application steps use the [KoROAD written test guide](https://www.safedriving.or.kr/enGuide/selectEnGuide05.do?language=en).

To reproduce the KoROAD data, run `python scripts/import-koroad.py english.pdf korean.pdf 2026-11-30` with `pypdfium2` and `Pillow` installed. Use PDFs from the same edition. The importer checks answer indices and deduplicates normalized prompts and options while retaining distinct figures and video questions.

Question 389 is available in English only because the two official language editions disagree on its answer key or options. Video question 998 links to the official video directory because it has no matching numbered post in that directory.

After editing Tailwind utility classes, run `npm ci` and `npm run build:css` from this folder. The generated stylesheet is committed so the site can run directly on a static host.
