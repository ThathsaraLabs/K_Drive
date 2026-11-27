function runKDrive() {
  "use strict";
  const app = document.querySelector("#app");
  const skip = document.querySelector(".skip");
  const storageKey = "k-drive:study:v1";
  const examGuide = "https://www.safedriving.or.kr/enGuide/selectEnGuide05.do?language=en";
  const procedure = "https://www.safedriving.or.kr/enGuide/selectEnGuide01.do?menuCd=MN-EN-1110";
  const developerSite = "https://vector-labs-ai.vercel.app/";
  const bank = new Map(questions.map(question => [question.num, question]));
  const ids = [...bank.keys()];
  const languages = { en: ["english", 0], si: ["sinhala", 1], ko: ["korean", 2] };
  const routes = { dashboard: "home", practice: "book", course: "video", mock: "clock", mistakes: "rotate", progress: "chart", guide: "guide" };
  const lessons = ["PvQ866pbOec", "5zY6liPHBc4", "W5zNg-1LLR0", "C7rL5nDj66c", "2RM_h1EdYBE"];
  const canEmbedLessons = ["http:", "https:"].includes(location.protocol);
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    clipboard: '<path d="M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="m7.5 11 1 1 2-2m2.5 1h3.5m-9 5 1 1 2-2m2.5 1h3.5"/>',
    book: '<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 1 1 0-4h14M8 7h8m-8 4h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 2.7-6.4L3 8m0-5v5h5m4 0v4l3 2"/>',
    chart: '<path d="M3 3v17h18M8 15v-3m5 3V8m5 7V5"/>',
    guide: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 4 4 14 0 18-4-4-4-14 0-18z"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    play: '<path d="m8 5 12 7-12 7z"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>'
  };

  let storageAvailable = true;
  let state = readState();
  let filter = "all";
  let query = "";
  let mockClass = state.licence;

  function readState() {
    const initial = { lang: "en", licence: 2, bilingual: false, bookmarks: [], stats: {}, history: [], session: null, courseLesson: 1, completedLessons: [] };
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return { ...initial, ...JSON.parse(saved) };
      const legacy = { sin: "si", eng: "en", kor: "ko" };
      return { ...initial, lang: legacy[localStorage.getItem("vl_lang_mode")] || initial.lang };
    } catch {
      return initial;
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      storageAvailable = false;
    }
  }

  function t(key) {
    return translations[key][languages[state.lang][1]];
  }

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function link(label, route, style = "", symbol = "") {
    return `<a class="btn ${style}" href="#${route}">${symbol ? icon(symbol) : ""}${t(label)}</a>`;
  }

  function button(label, action, { style = "", symbol = "", value = "", disabled = false } = {}) {
    return `<button type="button" class="btn ${style}" data-action="${action}" data-value="${value}" ${disabled ? "disabled" : ""}>${symbol ? icon(symbol) : ""}${t(label)}</button>`;
  }

  function external(label, url, style = "") {
    return `<a class="${style}" href="${url}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`;
  }

  function heading(label, copy = "", action = "") {
    return `<header class="page-heading"><div><h1 tabindex="-1">${t(label)}</h1>${copy ? `<p>${t(copy)}</p>` : ""}</div>${action}</header>`;
  }

  function getRoute() {
    const route = location.hash.slice(1).split("/")[0];
    return Object.hasOwn(routes, route) || ["session", "results"].includes(route) ? route : "home";
  }

  function go(route) {
    if (location.hash === `#${route}`) render(true);
    else location.hash = route;
  }

  function render(focus = false) {
    const route = getRoute();
    const page = route === "session" ? state.session?.mode || "practice" : route === "results" ? "results" : route;
    const active = route === "session" ? page === "mock" ? "mock" : "practice" : route === "results" ? "progress" : route;
    document.documentElement.lang = state.lang;
    skip.textContent = t("skip");
    const isHome = route === "home";
    const pages = { home: homePage, dashboard, practice: questionBank, course: coursePage, mock: mockSetup, mistakes: mistakeReview, progress: progressPage, guide: guidePage, session: sessionPage, results: resultPage };
    const brand = `<a class="brand" href="#home">
      <img src="assets/images/favicon.svg" alt="" width="44" height="44">
      <span class="brand-name"><span lang="en">Road Nuri</span><strong class="brand-hangul" lang="ko">누리</strong>${isHome ? "" : `<small>${t("theory")}</small>`}</span>
    </a>`;
    app.innerHTML = `
      <div class="shell ${isHome ? "home-shell" : ""}">
        ${isHome ? "" : `
        <aside class="sidebar">
          ${brand}
          <p class="nav-label">${t("workspace")}</p>
          <nav class="nav" aria-label="${t("workspace")}">
            ${Object.entries(routes).map(([name, symbol]) => `<a class="nav-link" href="#${name}" ${name === active ? 'aria-current="page"' : ""}>${icon(symbol)}${t(name)}</a>`).join("")}
          </nav>
          <div class="sidebar-bottom"><span class="tile">${icon("globe")}</span><div><strong>${t("korea")}</strong>${t("theory")}</div></div>
        </aside>`}
        <div>
          <header class="topbar">
            ${isHome ? brand : `<div class="crumb"><a href="#home">${t("home")}</a>${icon("chevron")}<strong>${t(page)}</strong></div>`}
            <label class="language">${icon("globe")}<span class="visually-hidden">${t("language")}</span>
              <select id="language"><option value="en" lang="en">English</option><option value="si" lang="si">සිංහල</option><option value="ko" lang="ko">한국어</option></select>
            </label>
          </header>
          <main id="main" tabindex="-1">
            ${storageAvailable ? "" : `<div class="notice" role="status">${t("storageError")}</div>`}
            ${pages[route]()}
            <footer>
              <span><b lang="en">Road Nuri</b> · <b lang="ko">누리</b> · ${t("footer")}</span>
              ${isHome ? "" : `<a class="footer-credit" href="${developerSite}" target="_blank" rel="noopener noreferrer">${t("developedBy")} <b lang="en">Vector Labs AI</b> ↗</a>`}
              ${external("official", examGuide)}
            </footer>
          </main>
        </div>
      </div>`;
    document.querySelector("#language").value = state.lang;
    if (route === "session" && state.session?.deadline) tick();
    if (focus) app.querySelector("h1")?.focus({ preventScroll: true });
  }

  function homePage() {
    const title = t("homeTitle");
    const accent = t("homeTitleAccent");
    return `
      <div class="home-study grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-x-0 md:gap-y-6">
        <header class="home-intro flex flex-col justify-center">
          <h1 tabindex="-1">${escapeHtml(title).replace(escapeHtml(accent), `<span>${escapeHtml(accent)}</span>`)}</h1>
          <p>${t("homeIntro")}</p>
        </header>
        <div class="home-photo order-last md:order-none">
          <img src="assets/images/seoul-boulevard.webp" alt="" width="1536" height="768" fetchpriority="high">
        </div>
        <div class="home-options grid grid-cols-1 gap-3 md:col-span-2 md:grid-cols-2 md:gap-4">
          <a class="entry-card grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 lg:gap-5" href="#practice">
            <span class="tile">${icon("clipboard")}</span>
            <div class="entry-content flex min-w-0 flex-col">
              <h2>${t("examPractice")}</h2>
              <p>${ids.length} ${t("questionsUnit")} · ${t("timedMocks")}</p>
              <p class="entry-languages">${t("practiceLanguages")}</p>
              <span class="entry-action">${t("openPractice")}${icon("arrow")}</span>
            </div>
          </a>
          <a class="entry-card course-entry grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 lg:gap-5" href="#course">
            <span class="tile course-tile">${icon("video")}</span>
            <div class="entry-content flex min-w-0 flex-col">
              <div class="entry-heading flex flex-wrap items-center justify-between gap-x-2">
                <h2>${t("course")}</h2>
                <span class="free-label">${t("free")}</span>
              </div>
              <p>${t("videoLessonsInSinhala").replace("{count}", lessons.length)}</p>
              <span class="entry-action">${t("openCourse")}${icon("arrow")}</span>
            </div>
          </a>
        </div>
      </div>
      ${homeCredits()}`;
  }

  function homeCredits() {
    return `
      <div class="home-credits">
        <section class="collaboration" aria-labelledby="collaboration-heading">
          <h2 id="collaboration-heading">${t("collaboration")}</h2>
          <ul class="collaboration-list">
            <li>
              <img src="assets/images/e9pay.png" alt="" width="447" height="447" loading="lazy">
              <span lang="en">E9pay</span>
            </li>
            <li>
              <img src="assets/images/seoul-language-academy.jpeg" alt="" width="439" height="439" loading="lazy">
              <span lang="en">Seoul International Academy of Languages</span>
            </li>
          </ul>
        </section>
        <section class="developer-credit" aria-labelledby="developer-heading">
          <h2 id="developer-heading">${t("developedBy")}</h2>
          <a class="developer-link" href="${developerSite}" target="_blank" rel="noopener noreferrer">
            <img src="assets/images/vector-labs-ai.png" alt="" width="1024" height="559" loading="lazy">
            <span lang="en">Vector Labs AI</span><span aria-hidden="true">↗</span>
          </a>
        </section>
      </div>`;
  }

  function lessonNumber() {
    const number = Number(location.hash.split("/")[1] || state.courseLesson);
    return Number.isInteger(number) && lessons[number - 1] ? number : 1;
  }

  function lessonTitle(number) {
    return `${t("lesson")} ${String(number).padStart(2, "0")}`;
  }

  function courseProgress() {
    const count = lessons.filter(id => state.completedLessons.includes(id)).length;
    return `<div class="course-progress-label"><span>${t("courseProgress")}</span><strong>${count}/${lessons.length}</strong></div>
      <progress class="progress" value="${count}" max="${lessons.length}" aria-label="${t("courseProgress")}"></progress>`;
  }

  function lessonList(number) {
    return lessons.map((id, index) => {
      const position = index + 1;
      const complete = state.completedLessons.includes(id);
      return `<li><a class="lesson-link" href="#course/${position}" ${position === number ? 'aria-current="page"' : ""}>
        <span class="lesson-status ${complete ? "is-complete" : ""}">${icon(complete ? "check" : "play")}</span>
        <span><strong>${lessonTitle(position)}</strong><small>${t(complete ? "completed" : "videoLesson")}</small></span>
        ${icon("chevron")}
      </a></li>`;
    }).join("");
  }

  function coursePage() {
    const number = lessonNumber();
    const id = lessons[number - 1];
    const complete = state.completedLessons.includes(id);
    const watchUrl = `https://www.youtube.com/watch?v=${id}`;
    if (state.courseLesson !== number) {
      state.courseLesson = number;
      save();
    }
    return `
      <header class="page-heading course-heading">
        <div><div class="course-labels"><span class="free-label">${t("free")}</span><span lang="si">සිංහල <span lang="en">(Sinhala)</span></span></div>
        <h1 tabindex="-1">${t("course")}</h1><p>${t("courseIntro")}</p></div>
      </header>
      <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(13rem,17rem)]">
        <section class="panel lesson-panel" aria-labelledby="lesson-title">
          <div class="lesson-header">
            <div><p class="lesson-counter">${t("lesson")} ${number} / ${lessons.length}</p><h2 id="lesson-title">${lessonTitle(number)}</h2></div>
            <a class="btn" href="${watchUrl}" target="_blank" rel="noopener noreferrer">${t("watchYoutube")} ↗</a>
          </div>
          <div class="lesson-player" id="lesson-player">
            ${canEmbedLessons ? `<button class="lesson-play" type="button" data-action="play-lesson" data-value="${number}">
              <span>${icon("play")}</span>${t("playLesson")}
            </button>` : `<div class="lesson-play lesson-fallback">
              <span>${icon("play")}</span>
              <a class="btn primary" href="${watchUrl}" target="_blank" rel="noopener">${t("watchYoutube")} ↗</a>
              <p>${t("localVideoHint")}</p>
            </div>`}
          </div>
          <div class="lesson-controls">
            <button class="btn completion-btn" type="button" data-action="complete-lesson" data-value="${number}" aria-pressed="${complete}">${icon("check")}<span>${t(complete ? "completed" : "markComplete")}</span></button>
            <div class="actions lesson-navigation">
              ${number > 1 ? link("previous", `course/${number - 1}`) : ""}
              ${number < lessons.length ? link("nextLesson", `course/${number + 1}`, "primary", "arrow") : ""}
            </div>
          </div>
        </section>
        <aside class="panel course-outline">
          <h2>${t("courseContent")}</h2>
          <div id="course-progress" role="status">${courseProgress()}</div>
          <ol id="lesson-list" class="lesson-list">${lessonList(number)}</ol>
        </aside>
      </div>`;
  }

  function totals() {
    const entries = Object.values(state.stats);
    const attempts = entries.reduce((sum, entry) => sum + entry.attempts, 0);
    const correct = entries.reduce((sum, entry) => sum + entry.correct, 0);
    return { unique: entries.length, accuracy: attempts ? `${Math.round(100 * correct / attempts)}%` : "—" };
  }

  function missedIds() {
    return ids.filter(id => state.stats[id]?.lastCorrect === false);
  }

  function statsGrid() {
    const { unique, accuracy } = totals();
    const stats = [["book", "", ids.length, "bank"], ["check", "teal", unique, "attempted"], ["target", "violet", accuracy, "accuracy"], ["rotate", "amber", missedIds().length, "review"]];
    return `<div class="stats">${stats.map(([symbol, color, count, label]) => `<div class="stat"><span class="tile ${color}">${icon(symbol)}</span><div><strong>${count}</strong><small>${t(label)}</small></div></div>`).join("")}</div>`;
  }

  function modeCard(title, copy, symbol, color, route, action) {
    const contents = `<span class="mode-top"><span class="tile ${color}">${icon(symbol)}</span><span class="arrow">${icon("arrow")}</span></span><strong>${t(title)}</strong><p>${t(copy)}</p>`;
    return route ? `<a class="mode-card" href="#${route}">${contents}</a>` : `<button type="button" class="mode-card" data-action="${action}">${contents}</button>`;
  }

  function dashboard() {
    return `${heading("welcome", "welcomeCopy")}
      <section class="hero">
        <div class="hero-content"><div class="hero-label">${t("heroLabel")}</div><h2>${t("heroTitle")}</h2><p>${t("heroCopy")}</p>
          <div class="hero-actions">
            ${state.session ? link("resume", "session", "primary", "play") : button("start", "quick", { style: "primary", symbol: "play" })}
            ${link("startMock", "mock", "secondary", "clock")}
          </div>
        </div>
      </section>
      ${statsGrid()}
      <section><h2 class="section-heading">${t("choose")}</h2><p class="section-copy">${t("chooseCopy")}</p>
        <div class="mode-grid">
          ${modeCard("quick", "quickCopy", "bolt", "", "", "quick")}
          ${modeCard("mock", "mockCopy", "clock", "violet", "mock")}
          ${modeCard("mistakes", "reviewCopy", "rotate", "amber", "mistakes")}
        </div>
      </section>`;
  }

  function questionText(id) {
    return bank.get(id)[languages[state.lang][0]];
  }

  function bookmark(id) {
    return `<button type="button" class="icon-btn" data-action="bookmark" data-value="${id}" aria-label="${t("bookmark")}" aria-pressed="${state.bookmarks.includes(id)}">${icon("bookmark")}</button>`;
  }

  function listHtml(list, empty = "noMatch") {
    if (!list.length) return `<p class="notice">${t(empty)}</p>`;
    return `<ul class="bank-list">${list.map(id => `<li><button class="bank-question" type="button" data-action="single" data-value="${id}"><span class="num">#${id}</span><span>${escapeHtml(questionText(id).stem)}</span></button>${bookmark(id)}</li>`).join("")}</ul>`;
  }

  function visibleIds() {
    const source = filter === "saved" ? ids.filter(id => state.bookmarks.includes(id)) : ids;
    const term = query.trim().toLowerCase();
    return term ? source.filter(id => {
      if (String(id) === term.replace(/^#/, "")) return true;
      const question = bank.get(id);
      return Object.values(languages).some(([key]) => question[key].stem.toLowerCase().includes(term));
    }) : source;
  }

  function questionBank() {
    return `${heading("bank", "", `<div class="actions">${button("fullPractice", "full")}${button("start", "quick", { style: "primary", symbol: "play" })}</div>`)}
      <div class="filters">
        <input class="search" id="search" type="search" value="${escapeHtml(query)}" placeholder="${t("search")}" aria-label="${t("search")}">
        ${["all", "saved"].map(key => `<button type="button" class="btn bank-filter" aria-pressed="${filter === key}" data-action="filter" data-value="${key}">${t(key)}</button>`).join("")}
      </div><div id="bank-list">${listHtml(visibleIds())}</div>`;
  }

  function mistakeReview() {
    const missed = missedIds();
    const saved = ids.filter(id => state.bookmarks.includes(id));
    return `${heading("mistakes", "reviewCopy")}
      <section class="panel"><h2>${t("mistakes")} · ${missed.length}</h2>
        ${missed.length ? `<div class="actions">${button("retry", "retry", { style: "primary", symbol: "rotate" })}</div>` : ""}${listHtml(missed, "noReview")}
      </section>
      <section class="panel"><h2>${t("saved")} · ${saved.length}</h2>
        ${saved.length ? `<div class="actions">${button("retry", "saved", { symbol: "bookmark" })}</div>` : ""}${listHtml(saved, "emptySaved")}
      </section>`;
  }

  function mockSetup() {
    return `${heading("mock", "mockCopy", state.session?.mode === "mock" ? link("resume", "session") : "")}
      <form id="mock-setup" class="panel settings">
        <h2>${t("examSetup")}</h2><p>${t("mockDetails")}</p>
        <fieldset><legend class="visually-hidden">${t("examSetup")}</legend>
          ${[1, 2].map(value => `<label class="radio-row"><input name="licence" type="radio" value="${value}" ${mockClass === value ? "checked" : ""}>${t(`class${value}`)}</label>`).join("")}
        </fieldset>
        <button type="submit" class="btn primary">${icon("play")}${t("startMock")}</button>
      </form>`;
  }

  function guidePage() {
    return `${heading("guide", "guideCopy")}
      <section class="panel"><h2>${t("theory")}</h2><p>${t("guideInfo")}</p>
        <div class="guide-links">${external("official", examGuide, "btn primary")}${external("procedure", procedure, "btn")}</div>
      </section>
      <section class="panel"><h2>${t("practice")}</h2>
        <div class="guide-links">
          ${external("officialBank", "https://www.safedriving.or.kr/subExamBoard/selectSubExamBoardEngList.do?menuCd=MN-PO-1152", "btn primary")}
          ${external("papers", "https://sites.google.com/view/indunilkorea/dl", "btn")}
          ${link("course", "course", "", "video")}
        </div>
      </section>`;
  }

  function progressPage() {
    const history = state.history;
    return `${heading("progress", storageAvailable ? "local" : "")}${statsGrid()}
      <section class="panel"><h2>${t("history")}</h2>
        ${history.length ? `<ul class="history">${history.map(item => `<li><span><strong>${t(item.mode)}</strong> · ${new Date(item.date).toLocaleDateString(state.lang)} · ${item.correct}/${item.ids.length}</span>${button("results", "result", { value: item.date, symbol: "arrow" })}</li>`).join("")}</ul>` : `<p>${t("noHistory")}</p>`}
      </section>`;
  }

  function shuffled(list) {
    const output = [...list];
    for (let position = output.length - 1; position > 0; position--) {
      const random = Math.floor(Math.random() * (position + 1));
      [output[random], output[position]] = [output[position], output[random]];
    }
    return output;
  }

  function startSession(mode, list, licence = state.licence) {
    if (!list.length) return;
    if (state.session && !window.confirm(t("replace"))) return;
    state.licence = licence;
    state.session = {
      mode, licence, ids: list, position: 0, answers: {}, checked: {},
      deadline: mode === "mock" ? Date.now() + 40 * 60_000 : null
    };
    save();
    go("session");
  }

  function record(id, answer) {
    const previous = state.stats[id] || { attempts: 0, correct: 0 };
    const matched = answer === bank.get(id).answer;
    state.stats[id] = { attempts: previous.attempts + 1, correct: previous.correct + Number(matched), lastCorrect: matched };
  }

  function sessionPage() {
    const session = state.session;
    if (!session) return `${heading("practice")}<p class="notice">${t("emptySession")}</p>${link("dashboard", "dashboard")}`;
    const isMock = session.mode === "mock";
    const id = session.ids[session.position];
    const { stem, choices } = questionText(id);
    const selected = session.answers[id];
    const checked = session.checked[id];
    const answer = bank.get(id).answer;
    const korean = state.lang !== "ko" && state.bilingual ? bank.get(id).korean : null;
    const count = Object.keys(session.answers).length;
    const total = session.ids.length;
    const last = session.position === total - 1;
    return `${heading(session.mode, "", button(isMock ? "submit" : "finish", "finish", { style: "secondary" }))}
      <div class="session-layout">
        <section class="panel">
          <div class="session-top"><span class="pill">${t("question")} ${session.position + 1} / ${total}</span>
            <div class="actions">${isMock ? `<span id="timer" class="timer" aria-label="${t("timeLeft")}"></span>` : ""}${bookmark(id)}</div>
          </div>
          <progress class="progress" value="${count}" max="${total}" aria-label="${t("answered")}"></progress>
          <h2 class="question" tabindex="-1">${escapeHtml(stem)}${korean ? `<span class="question-ko" lang="ko"><br>${escapeHtml(korean.stem)}</span>` : ""}</h2>
          ${state.lang === "ko" ? "" : `<label class="section-copy"><input id="bilingual" type="checkbox" ${korean ? "checked" : ""}> ${t("secondary")}</label>`}
          <div class="options">
            ${choices.map((choice, index) => `<button type="button" class="option ${checked ? index === answer ? "correct" : index === selected ? "wrong" : "" : ""}" data-action="answer" data-value="${index}" aria-pressed="${selected === index}" ${checked ? "disabled" : ""}>
              <span class="option-key">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(choice)}${korean ? `<br><span lang="ko">${escapeHtml(korean.choices[index])}</span>` : ""}</span>
            </button>`).join("")}
          </div>
          ${checked ? `<div class="feedback ${answer === selected ? "" : "wrong"}" tabindex="-1" role="status"><strong>${t(answer === selected ? "correct" : "incorrect")}</strong> · ${t("answer")} — ${escapeHtml(choices[answer])}</div>` : ""}
          <div class="session-controls">
            ${button("previous", "jump", { value: session.position - 1, disabled: !session.position })}
            <div class="actions">
              ${!isMock && !checked ? button("check", "check", { style: "primary", disabled: selected === undefined }) : ""}
              ${last ? button(isMock ? "submit" : "finish", "finish", { style: !isMock && !checked ? "" : "primary" }) : button("next", "jump", { value: session.position + 1, symbol: "arrow" })}
            </div>
          </div>
        </section>
        <aside class="panel navigator"><h2>${t("answered")} · ${count}/${total}</h2>
          <div class="question-grid">${session.ids.map((questionId, index) => {
            const answered = Object.hasOwn(session.answers, questionId);
            return `<button type="button" class="${answered ? "done" : ""}" data-action="jump" data-value="${index}" ${index === session.position ? 'aria-current="true"' : ""} aria-label="${t("question")} ${index + 1}, ${t(answered ? "answered" : "unanswered")}">${index + 1}</button>`;
          }).join("")}</div>
        </aside>
      </div>`;
  }

  function finish(expired = false) {
    const session = state.session;
    if (!session) return;
    const answered = Object.keys(session.answers).length;
    if (!expired && answered < session.ids.length && !window.confirm(t("submitConfirm"))) return;
    let correct = 0;
    for (const id of session.ids) {
      if (!Object.hasOwn(session.answers, id)) continue;
      const answer = session.answers[id];
      if (!session.checked[id]) record(id, answer);
      if (answer === bank.get(id).answer) correct++;
    }
    const date = Date.now();
    state.history.unshift({ ...session, date, correct, expired });
    state.history = state.history.slice(0, 40);
    state.result = date;
    state.session = null;
    save();
    if (getRoute() === "session" || !expired) go("results");
    else render();
  }

  function resultPage() {
    const item = state.history.find(result => result.date === state.result) || state.history[0];
    if (!item) return `${heading("results")}<p class="notice">${t("noHistory")}</p>${link("practice", "practice")}`;
    const percent = (100 * item.correct) / item.ids.length;
    const pass = item.licence === 1 ? percent >= 70 : percent >= 60;
    const missed = item.ids.filter(id => item.answers[id] !== bank.get(id).answer);
    return `${heading("results", "", link("dashboard", "dashboard"))}
      ${item.expired ? `<div class="notice" role="status">${t("expired")}</div>` : ""}
      <section class="panel">
        <div class="result-meta"><div><h2>${t(item.mode)}</h2><span class="result-score">${Number(percent.toFixed(1))}%</span><p>${item.correct} / ${item.ids.length} · ${t("correct")}</p></div>
          ${item.mode === "mock" ? `<div><strong>${t(pass ? "pass" : "fail")}</strong><p>${t(`class${item.licence}`)}</p></div>` : ""}
        </div>
        <div class="actions">${missed.length ? button("retry", "retry-result", { style: "primary", symbol: "rotate" }) : ""}${link("progress", "progress")}</div>
      </section>
      <section class="panel"><h2>${t("review")}</h2>
        ${item.ids.map(id => {
          const { stem, choices } = questionText(id);
          const choice = item.answers[id];
          const answer = bank.get(id).answer;
          return `<details class="result-row"><summary>#${id} · ${escapeHtml(stem)} <span class="pill">${t(choice === undefined ? "unanswered" : choice === answer ? "correct" : "incorrect")}</span></summary>
            ${choice === undefined ? "" : `<p>${t("yourAnswer")} — ${escapeHtml(choices[choice])}</p>`}<p>${t("answer")} — ${escapeHtml(choices[answer])}</p></details>`;
        }).join("")}
      </section>`;
  }

  function tick() {
    const deadline = state.session?.deadline;
    if (!deadline) return;
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!seconds) {
      finish(true);
      return;
    }
    const timer = document.querySelector("#timer");
    if (!timer) return;
    timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    timer.classList.toggle("low", seconds <= 60);
  }

  app.addEventListener("click", event => {
    const control = event.target.closest("[data-action]");
    if (!control) return;
    const { action, value } = control.dataset;
    const number = Number(value);
    const session = state.session;
    const id = session?.ids[session.position];
    if (["answer", "check", "jump", "finish"].includes(action) && (!session || (session.deadline && session.deadline <= Date.now()))) {
      tick();
      return;
    }
    switch (action) {
      case "play-lesson": {
        const id = lessons[number - 1];
        if (!canEmbedLessons || !id || getRoute() !== "course") return;
        const player = document.createElement("iframe");
        player.title = lessonTitle(number);
        player.referrerPolicy = "strict-origin-when-cross-origin";
        player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        player.allowFullscreen = true;
        player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        document.querySelector("#lesson-player").replaceChildren(player);
        player.focus();
        return;
      }
      case "complete-lesson": {
        const id = lessons[number - 1];
        if (!id || getRoute() !== "course") return;
        const complete = !state.completedLessons.includes(id);
        state.completedLessons = complete ? [...state.completedLessons, id] : state.completedLessons.filter(item => item !== id);
        save();
        control.setAttribute("aria-pressed", String(complete));
        control.querySelector("span").textContent = t(complete ? "completed" : "markComplete");
        document.querySelector("#course-progress").innerHTML = courseProgress();
        document.querySelector("#lesson-list").innerHTML = lessonList(number);
        return;
      }
      case "quick":
        startSession("quick", shuffled(ids).slice(0, 10));
        return;
      case "full":
        startSession("practice", ids);
        return;
      case "single":
        startSession("practice", [number]);
        return;
      case "retry":
        startSession("mistakes", missedIds());
        return;
      case "saved":
        startSession("saved", ids.filter(item => state.bookmarks.includes(item)));
        return;
      case "retry-result": {
        const item = state.history.find(result => result.date === state.result) || state.history[0];
        if (item) startSession("mistakes", item.ids.filter(questionId => item.answers[questionId] !== bank.get(questionId).answer));
        return;
      }
      case "filter":
        filter = value;
        render();
        break;
      case "bookmark": {
        const alreadySaved = state.bookmarks.includes(number);
        state.bookmarks = alreadySaved ? state.bookmarks.filter(item => item !== number) : [...state.bookmarks, number];
        save();
        if ((getRoute() === "practice" && filter === "saved") || getRoute() === "mistakes" || !storageAvailable) render();
        else control.setAttribute("aria-pressed", String(!alreadySaved));
        break;
      }
      case "jump":
        if (number < 0 || number >= session.ids.length) return;
        session.position = number;
        save();
        render();
        app.querySelector(".question")?.focus({ preventScroll: true });
        return;
      case "answer":
        if (session.checked[id]) return;
        session.answers[id] = number;
        save();
        render();
        break;
      case "check":
        if (session.mode === "mock" || session.checked[id] || !Object.hasOwn(session.answers, id)) return;
        session.checked[id] = true;
        record(id, session.answers[id]);
        save();
        render();
        app.querySelector(".feedback")?.focus({ preventScroll: true });
        return;
      case "finish":
        finish();
        return;
      case "result":
        state.result = number;
        save();
        go("results");
        return;
      default:
        return;
    }
    app.querySelector(`[data-action="${action}"][data-value="${value}"]`)?.focus({ preventScroll: true });
  });

  app.addEventListener("input", event => {
    if (event.target.id !== "search") return;
    query = event.target.value;
    document.querySelector("#bank-list").innerHTML = listHtml(visibleIds());
  });

  app.addEventListener("change", event => {
    const { id, value, checked, name } = event.target;
    if (name === "licence") mockClass = Number(value);
    if (id === "language" || id === "bilingual") {
      if (id === "language" && Object.hasOwn(languages, value)) state.lang = value;
      if (id === "bilingual") state.bilingual = checked;
      save();
      render();
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  });

  app.addEventListener("submit", event => {
    if (event.target.id !== "mock-setup") return;
    event.preventDefault();
    startSession("mock", shuffled(ids).slice(0, 40), mockClass);
  });

  skip.addEventListener("click", event => {
    event.preventDefault();
    document.querySelector("#main").focus();
  });
  window.addEventListener("hashchange", () => {
    render(true);
    window.scrollTo(0, 0);
  });
  window.addEventListener("storage", event => {
    if (event.key !== storageKey) return;
    state = readState();
    render();
  });
  document.addEventListener("visibilitychange", tick);
  setInterval(tick, 250);
  render();
}

runKDrive();
