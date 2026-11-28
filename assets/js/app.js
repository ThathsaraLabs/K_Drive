function runKDrive() {
  "use strict";
  const app = document.querySelector("#app");
  const skip = document.querySelector(".skip");
  const storageKey = "k-drive:study:v1";
  const examGuide = "https://www.safedriving.or.kr/enGuide/selectEnGuide05.do?language=en";
  const procedure = "https://www.safedriving.or.kr/enGuide/selectEnGuide01.do?menuCd=MN-EN-1110";
  const developerSite = "https://vector-labs-ai.vercel.app/";
  const e9paySite = "https://www.e9pay.co.kr/";
  const academySite = "https://sialedu.vercel.app/";
  const officialBank = "https://www.safedriving.or.kr/subExamBoard/selectSubExamBoardEngList.do?menuCd=MN-PO-1152";
  const koreanBank = "https://www.safedriving.or.kr/subExamBoard/selectSubExamBoardKor.do?bbscttSn=1955&menuCd=MN-PO-1151";
  const safeDriving = "https://www.safedriving.or.kr";
  const practicalBooking = safeDriving + "/drvLicnsExam/selectDrvLicnsExamTerms.do?menuCd=MN-PO-1132";
  const videoBoard = "https://www.safedriving.or.kr/subExamBoard/";
  const videoPosts = {
    966: 1301, 967: 1302, 968: 1303, 969: 563, 970: 1304, 971: 1305, 972: 564,
    973: 1526, 974: 1527, 975: 1528, 976: 1529, 977: 1530, 978: 1706, 979: 1306,
    980: 1307, 981: 1786, 982: 1787, 983: 1788, 984: 1789, 985: 1790, 986: 1710,
    987: 1308, 988: 1791, 989: 1707, 990: 1792, 991: 1309, 992: 566, 993: 1708,
    994: 1310, 995: 392, 996: 1793, 997: 1709, 999: 567, 1000: 1711
  };
  const bank = new Map([...questions, ...koroadQuestions].map(question => [question.num, question]));
  const openingQuestion = koroadQuestions.find(question => question.image && !question.video);
  if (openingQuestion?.sourceNum === 681) openingQuestion.sinhala = {
    stem: "රූපයේ දැක්වෙන අවස්ථාවේ වැරදි ධාවන ක්‍රම දෙක තෝරන්න.",
    choices: [
      "කෙළින්ම යාමට අදහස් කරන්නේ නම් කොළ සංඥාව දැල්වෙන විට ඉදිරියට යාම.",
      "වමට හැරීමට අදහස් කරන්නේ නම් ප්‍රතිවිරුද්ධ දිශාවෙන් එන වාහන ගැන අවධානයෙන් කොළ සංඥාවේදී හැරීම.",
      "වමට හැරීමට අදහස් කරන්නේ නම් වමට හැරෙන කොළ ඊතල සංඥාව දැල්වෙන විට හැරීම.",
      "පළමු මංතීරුවෙන් දකුණට හැරීමට අදහස් කරන්නේ නම් නැවතුම් රේඛාවට පෙර මොහොතක් නවතා පසුව සෙමින් හැරීම.",
      "දකුණට හැරීමට නම් කල්තියා මාර්ගයේ දකුණු කෙළවරට සෙමින් ළඟා වී හැරීම."
    ],
    context: ["එක් දිශාවකට මංතීරු දෙකක් ඇති මාර්ගයක හන්දියක්", "රතු රථවාහන සංඥාව", "ආරක්ෂිත සංඥා අවස්ථාවක් නොමැතිව වමට හැරීමට අවසර දෙන ලකුණ", "හන්දියට ඇතුළු වීමට පෙර"]
  };
  const bankPageSize = 40;
  const languages = { en: ["english", 0], si: ["sinhala", 1], ko: ["korean", 2] };
  const languageNames = { en: "English", si: "සිංහල", ko: "한국어" };
  const routes = { dashboard: "dashboard", practice: "book", course: "video", mock: "clock", mistakes: "rotate", progress: "chart", guide: "guide" };
  const lessons = ["PvQ866pbOec", "5zY6liPHBc4", "W5zNg-1LLR0", "C7rL5nDj66c", "2RM_h1EdYBE"];
  const canEmbedLessons = ["http:", "https:"].includes(location.protocol);
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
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
  const translatingQuestions = new Set();
  const translationErrors = new Set();
  let state = readState();
  let filter = "all";
  let query = "";
  let bankPage = 0;
  let mockClass = state.licence;

  function readState() {
    const initial = { lang: "en", licence: 2, bookmarks: [], stats: {}, history: [], session: null, courseLesson: 1, completedLessons: [] };
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const restored = { ...initial, ...JSON.parse(saved) };
        if (!Object.hasOwn(languages, restored.lang)) restored.lang = initial.lang;
        return restored;
      }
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

  function languageChoices(action, label, active, question = null) {
    return `<div class="language-choice" role="group" aria-label="${t(label)}">
      <span class="language-choice-label">${icon("globe")}${t(label)}</span>
      <div class="language-choice-options">${Object.entries(languageNames).map(([key, name]) => {
        const unavailable = question && key !== "si" && !question[languages[key][0]];
        return `<button type="button" lang="${key}" data-action="${action}" data-value="${key}" aria-pressed="${key === active}" ${unavailable ? "disabled" : ""}>${name}</button>`;
      }).join("")}</div>
    </div>`;
  }

  function heading(label, copy = "", action = "") {
    return `<header class="page-heading"><div><h1 tabindex="-1">${t(label)}</h1>${copy ? `<p>${t(copy)}</p>` : ""}</div>${action}</header>`;
  }

  function getRoute() {
    const route = location.hash.slice(1).split("/")[0];
    return Object.hasOwn(routes, route) || ["exam", "session", "results"].includes(route) ? route : "home";
  }

  function go(route) {
    if (location.hash === `#${route}`) render(true);
    else location.hash = route;
  }

  function render(focus = false) {
    const route = getRoute();
    const page = route === "session" ? state.session?.mode || "practice" : route === "exam" ? "examPractice" : route;
    const active = route === "session" ? page === "mock" ? "mock" : "practice" : route === "results" ? "progress" : route;
    document.documentElement.lang = state.lang;
    skip.textContent = t("skip");
    const isHome = route === "home";
    const isExam = route === "exam";
    const pages = { home: homePage, exam: examPage, dashboard, practice: questionBank, course: coursePage, mock: mockSetup, mistakes: mistakeReview, progress: progressPage, guide: guidePage, session: sessionPage, results: resultPage };
    const brand = `<a class="brand" href="#home">
      <img src="assets/images/favicon.svg" alt="" width="44" height="44">
      <span class="brand-name">
        <span class="brand-title"><span lang="en">Road Nuri</span><span class="brand-version"><span class="visually-hidden">${t("version")} </span><span aria-hidden="true">v</span>2.0</span></span>
        <span class="brand-hangul" lang="ko">로드누리</span>
      </span>
    </a>`;
    app.innerHTML = `
      <div class="shell ${isHome ? "home-shell" : isExam ? "exam-shell" : ""}">
        ${isHome || isExam ? "" : `
        <aside class="sidebar">
          ${brand}
          <p class="nav-label">${t("workspace")}</p>
          <nav class="nav" aria-label="${t("workspace")}">
            ${Object.keys(routes).map(name => studyLink(name, active)).join("")}
          </nav>
          ${developerLink("developer-sidebar")}
        </aside>`}
        <div>
          <header class="topbar${isHome ? "" : " workspace-topbar"}">
            ${isHome ? brand : `<div class="topbar-location">${link("home", "home", "primary home-link", "home")}<span class="topbar-page">${t(page)}</span></div>`}
            ${isHome ? languageChoices("site-language", "language", state.lang) : `<label class="language">${icon("globe")}<span class="visually-hidden">${t("language")}</span>
              <select id="language"><option value="en" lang="en">English</option><option value="si" lang="si">සිංහල</option><option value="ko" lang="ko">한국어</option></select>
            </label>`}
          </header>
          <main id="main" tabindex="-1">
            ${storageAvailable ? "" : `<div class="notice" role="status">${t("storageError")}</div>`}
            ${pages[route]()}
            ${siteFooter(route)}
          </main>
        </div>
      </div>`;
    const languageSelect = document.querySelector("#language");
    if (languageSelect) languageSelect.value = state.lang;
    if (route === "session" && state.session?.deadline) tick();
    if (focus) app.querySelector("h1")?.focus({ preventScroll: true });
  }

  function homePage() {
    const title = t("homeTitle");
    const accent = t("homeTitleAccent");
    return `
      <section class="home-study" aria-labelledby="home-title">
        <div class="home-photo" aria-hidden="true">
          <img src="assets/images/seoul-boulevard.webp" alt="" width="1536" height="768" fetchpriority="high">
        </div>
        <header class="home-intro">
          <div class="home-country"><img src="assets/images/south-korea-flag.svg" alt="" width="27" height="18"><span>${t("korea")}</span></div>
          <h1 id="home-title" tabindex="-1">${escapeHtml(title).replace(escapeHtml(accent), `<span>${escapeHtml(accent)}</span>`)}</h1>
          <p>${t("homeIntro")}</p>
        </header>
        <div class="home-options grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          <a class="entry-card grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 lg:gap-4" href="#exam">
            <span class="tile">${icon("clipboard")}</span>
            <div class="entry-content flex min-w-0 flex-col">
              <div class="entry-heading flex items-start justify-between gap-x-2">
                <h2 class="min-w-0">${t("examPractice")}</h2>
                <span class="free-label">${t("free")}</span>
              </div>
              <p>${availableIds().length.toLocaleString(state.lang)} ${t("questionsUnit")} · ${t("timedMocks")}</p>
              <p class="entry-languages">${t("practiceLanguages")}</p>
              <span class="entry-action">${t("openPractice")}<span>${icon("arrow")}</span></span>
            </div>
          </a>
          <a class="entry-card course-entry grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 lg:gap-4" href="#course">
            <span class="tile course-tile">${icon("video")}</span>
            <div class="entry-content flex min-w-0 flex-col">
              <div class="entry-heading flex items-start justify-between gap-x-2">
                <h2 class="min-w-0">${t("course")}</h2>
                <span class="free-label">${t("free")}</span>
              </div>
              <p>${t("courseLanguage")}</p>
              <span class="entry-action">${t("openCourse")}<span>${icon("arrow")}</span></span>
            </div>
          </a>
        </div>
      </section>
      <a class="entry-card resource-entry" href="#guide">
        <span class="tile resource-tile">${icon("guide")}</span>
        <div class="entry-content"><h2>${t("guide")}</h2><p>${t("resourceEntryCopy")}</p></div>
        <span class="entry-action">${t("openResources")}<span>${icon("arrow")}</span></span>
      </a>`;
  }

  function siteFooter(route) {
    const hasQuestionSources = ["practice", "mock", "session", "results"].includes(route);
    return `<footer class="site-footer">
      ${hasQuestionSources ? questionSources() : ""}
      ${collaborationCredits()}
      <div class="footer-meta">
        <span><b lang="en">Road Nuri</b> · <b lang="ko">로드누리</b> · ${t("footer")} · <time datetime="2026">2026</time></span>
        ${external("official", examGuide)}
      </div>
    </footer>`;
  }

  function questionSources() {
    return `<section class="question-sources" aria-labelledby="question-sources-title">
      <h2 id="question-sources-title">${t("questionSources")}</h2>
      <p>${t("sourceNote")}</p>
      <ul>
        <li>${external("officialEnglishBank", officialBank)}</li>
        <li>${external("officialKoreanBank", koreanBank)}</li>
        <li>${external("officialVideos", videoBoard + "selectSubExamBoardMovieList.do?menuCd=MN-PO-1153")}</li>
      </ul>
      <p>${t("sinhalaSourceNote")}</p>
    </section>`;
  }

  function collaborationCredits() {
    return `
      <div class="home-credits">
        ${developerLink("developer-credit")}
        <section class="collaboration" aria-labelledby="collaboration-heading">
          <h2 id="collaboration-heading">${t("collaboration")}</h2>
          <ul class="collaboration-list">
            <li>
              <a class="partner-link" href="${e9paySite}" target="_blank" rel="noopener noreferrer">
                <img src="assets/images/e9pay.png" alt="" width="447" height="447" loading="lazy">
                <span lang="en">E9pay</span><span class="external-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a class="partner-link" href="${academySite}" target="_blank" rel="noopener noreferrer">
                <img src="assets/images/seoul-language-academy.jpeg" alt="" width="439" height="439" loading="lazy">
                <span lang="en">Seoul International Academy of Languages</span><span class="external-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </section>
      </div>`;
  }

  function developerLink(style) {
    return `<a class="developer-link ${style}" href="${developerSite}" target="_blank" rel="noopener noreferrer">
      <img src="assets/images/vector-labs-ai.png" alt="" width="1024" height="559" loading="lazy">
      <span class="developer-label"><span>${t("developedBy")}</span><strong lang="en">Vector Labs AI</strong></span>
      <span class="external-arrow" aria-hidden="true">↗</span>
    </a>`;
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
    const thumbnail = `<span class="lesson-thumbnail-copy" lang="en">
      <span class="lesson-thumbnail-brand">Road Nuri</span>
      <strong>Lesson ${String(number).padStart(2, "0")}</strong>
    </span>`;
    if (state.courseLesson !== number) {
      state.courseLesson = number;
      save();
    }
    return `
      <header class="page-heading course-heading">
        <div><div class="course-labels"><span class="free-label">${t("free")}</span><span>${t("courseLanguage")}</span></div>
        <h1 tabindex="-1">${t("course")}</h1><p>${t("courseIntro")}</p></div>
      </header>
      <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(13rem,17rem)]">
        <section class="panel lesson-panel" aria-labelledby="lesson-title">
          <div class="lesson-header">
            <div><p class="lesson-counter">${t("lesson")} ${number} / ${lessons.length}</p><h2 id="lesson-title">${lessonTitle(number)}</h2></div>
            <a class="btn" href="${watchUrl}" target="_blank" rel="noopener noreferrer">${t("watchYoutube")} ↗</a>
          </div>
          <div class="lesson-player" id="lesson-player">
            ${canEmbedLessons ? `<button class="lesson-play" type="button" data-action="play-lesson" data-value="${number}" aria-label="${t("playLesson")}: ${lessonTitle(number)}">
              ${thumbnail}<span class="lesson-play-icon">${icon("play")}</span>
            </button>` : `<a class="lesson-play" href="${watchUrl}" target="_blank" rel="noopener" aria-label="${t("watchYoutube")}: ${lessonTitle(number)}">
              ${thumbnail}<span class="lesson-play-icon">${icon("play")}</span>
            </a>`}
          </div>
          ${canEmbedLessons ? "" : `<p class="lesson-local-hint">${t("localVideoHint")}</p>`}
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
    return [...bank.keys()].filter(id => state.stats[id]?.lastCorrect === false);
  }

  function statsGrid() {
    const { unique, accuracy } = totals();
    const stats = [["book", "", availableIds().length.toLocaleString(state.lang), "bank"], ["check", "teal", unique, "attempted"], ["target", "violet", accuracy, "accuracy"], ["rotate", "amber", missedIds().length, "review"]];
    return `<div class="stats">${stats.map(([symbol, color, count, label]) => `<div class="stat"><span class="tile ${color}">${icon(symbol)}</span><div><strong>${count}</strong><small>${t(label)}</small></div></div>`).join("")}</div>`;
  }

  function modeCard(title, copy, symbol, color, route, action) {
    const contents = `<span class="mode-top"><span class="tile ${color}">${icon(symbol)}</span><span class="arrow">${icon("arrow")}</span></span><strong>${t(title)}</strong><p>${t(copy)}</p>`;
    return route ? `<a class="mode-card" href="#${route}">${contents}</a>` : `<button type="button" class="mode-card" data-action="${action}">${contents}</button>`;
  }

  function studyLink(name, active) {
    const isPractice = name === "practice";
    const current = name === active ? `aria-current="${isPractice ? "location" : "page"}"` : "";
    return `<a class="nav-link nav-link-${name}" href="#${isPractice ? "exam" : name}" ${current}>
      <span class="nav-icon">${icon(routes[name])}</span><span>${t(isPractice ? "examPractice" : name)}</span>
    </a>`;
  }

  function examPage() {
    const choices = [
      ["mock", "mock", "mockCopy", "openMockSetup"],
      ["practice", "questionPractice", "questionPracticeCopy", "openQuestionBank"]
    ];
    return `${heading("examPractice", "examChoiceCopy")}
      <div class="exam-choices">
        ${choices.map(([route, title, copy, action]) => `<a class="exam-choice exam-choice-${route}" href="#${route}">
          <span class="exam-choice-icon">${icon(routes[route])}</span>
          <div><h2>${t(title)}</h2><p>${t(copy)}</p></div>
          <span class="exam-choice-action">${t(action)} ${icon("arrow")}</span>
        </a>`).join("")}
      </div>
      <section class="exam-tools" aria-labelledby="exam-tools-title">
        <h2 class="section-heading" id="exam-tools-title">${t("studyTools")}</h2>
        <nav class="exam-tool-links" aria-labelledby="exam-tools-title">
          ${["dashboard", "progress", "mistakes", "course", "guide"].map(name => studyLink(name)).join("")}
        </nav>
      </section>`;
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

  function questionText(id, language = state.lang) {
    const question = bank.get(id);
    return question[languages[language][0]] || question.english;
  }

  function questionLanguageFor(id, preferred) {
    return bank.get(id)[languages[preferred]?.[0]] ? preferred : "en";
  }

  async function translateSinhala(id) {
    const question = bank.get(id);
    if (!question || question.sinhala || translatingQuestions.has(id)) return;
    translatingQuestions.add(id);
    translationErrors.delete(id);
    render();
    try {
      const texts = [question.english.stem, ...question.english.choices];
      const translated = await Promise.all(texts.map(async text => {
        const params = new URLSearchParams({ client: "gtx", sl: "en", tl: "si", dt: "t", q: text });
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?${params}`, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error("Translation failed");
        const data = await response.json();
        const result = data[0].map(part => part[0] || "").join("");
        if (!result.trim()) throw new Error("Empty translation");
        return result;
      }));
      question.sinhala = { stem: translated[0], choices: translated.slice(1) };
      question.machineSinhala = true;
    } catch {
      translationErrors.add(id);
    } finally {
      translatingQuestions.delete(id);
      if (getRoute() === "session") render();
    }
  }

  function availableIds() {
    const source = state.lang === "si" ? questions : koroadQuestions;
    const ids = source.filter(question => question[languages[state.lang][0]]).map(question => question.num);
    if (!openingQuestion?.[languages[state.lang][0]]) return ids;
    return [openingQuestion.num, ...ids.filter(id => id !== openingQuestion.num)];
  }

  function displayNumber(id) {
    return bank.get(id).sourceNum || id;
  }

  function savedIds() {
    return [...new Set(state.bookmarks)].filter(id => bank.has(id));
  }

  function bookmark(id) {
    return `<button type="button" class="icon-btn" data-action="bookmark" data-value="${id}" aria-label="${t("bookmark")}" aria-pressed="${state.bookmarks.includes(id)}">${icon("bookmark")}</button>`;
  }

  function listHtml(list, empty = "noMatch") {
    if (!list.length) return `<p class="notice">${t(empty)}</p>`;
    return `<ul class="bank-list">${list.map(id => {
      const language = questionLanguageFor(id, state.lang);
      return `<li><button class="bank-question" type="button" data-action="single" data-value="${id}"><span class="num">#${displayNumber(id)}</span><span lang="${language}">${escapeHtml(questionText(id, language).stem)}</span></button>${bookmark(id)}</li>`;
    }).join("")}</ul>`;
  }

  function visibleIds() {
    const source = filter === "saved" ? savedIds() : availableIds();
    const term = query.trim().toLowerCase();
    return term ? source.filter(id => {
      if (String(displayNumber(id)) === term.replace(/^#/, "")) return true;
      const question = bank.get(id);
      return Object.values(languages).some(([key]) => question[key]?.stem.toLowerCase().includes(term));
    }) : source;
  }

  function bankResults() {
    const matches = visibleIds();
    const pages = Math.max(1, Math.ceil(matches.length / bankPageSize));
    bankPage = Math.min(Math.max(bankPage, 0), pages - 1);
    const start = bankPage * bankPageSize;
    return `${listHtml(matches.slice(start, start + bankPageSize))}
      ${pages === 1 ? "" : `<div class="session-controls bank-pagination">
        ${button("previous", "bank-page", { value: bankPage - 1, disabled: bankPage === 0 })}
        <span class="pill">${bankPage + 1} / ${pages}</span>
        ${button("next", "bank-page", { value: bankPage + 1, disabled: bankPage + 1 >= pages })}
      </div>`}`;
  }

  function questionBank() {
    const ongoing = state.session?.mode === "practice";
    return `${heading("bank")}
      <section class="bank-start" aria-labelledby="bank-start-title">
        <div>
          <h2 id="bank-start-title">${t("orderedPractice")}</h2>
          <p>${t("orderedPracticeCopy")}</p>
          ${state.lang === "si" ? `<p class="bank-caption">${t("sinhalaBankNote")}</p>` : ""}
        </div>
        <div class="actions">
          ${button("startQuestionOne", "full", { style: "primary", symbol: "arrow" })}
          ${ongoing ? link("resume", "session") : button("quick", "quick")}
        </div>
      </section>
      <div class="filters">
        <input class="search" id="search" type="search" value="${escapeHtml(query)}" placeholder="${t("search")}" aria-label="${t("search")}">
        ${["all", "saved"].map(key => `<button type="button" class="btn bank-filter" aria-pressed="${filter === key}" data-action="filter" data-value="${key}">${t(key)}</button>`).join("")}
      </div><div id="bank-list">${bankResults()}</div>`;
  }

  function mistakeReview() {
    const missed = missedIds();
    const saved = savedIds();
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
    const steps = [
      {
        title: "resourcePrepare", copy: "resourcePrepareCopy", links: [
          ["officialEnglishBank", officialBank],
          ["officialKoreanBank", koreanBank],
          ["resourceCentres", safeDriving + "/enGuide/selectEnGuide12.do"]
        ]
      },
      {
        title: "resourceSafety", copy: "resourceSafetyCopy", links: [
          ["resourceEducation", safeDriving + "/applyTfcSftEdu/selectApplyTfcSftEduSchedule.do?menuCd=MN-PO-1121"],
          ["resourcePhysical", safeDriving + "/dtGuide/selectDtGuide07.do"]
        ]
      },
      {
        title: "resourceWritten", copy: "resourceWrittenCopy", links: [
          ["official", examGuide],
          ["resourceId", safeDriving + "/commonManage/selectCommonIdAcceptRangePop.do"],
          ["resourceWalkIn", safeDriving + "/dtGuide/selectDtGuide02Pop.do"]
        ]
      },
      {
        title: "resourceSkills", copy: "resourceSkillsCopy", links: [
          ["resourceBookSkills", practicalBooking],
          ["resourcePermit", safeDriving + "/pracLicnsIssue/selectPracLicnsIssueChoice.do?menuCd=MN-PO-1141"]
        ]
      },
      {
        title: "resourceRoad", copy: "resourceRoadCopy", links: [
          ["resourceBookRoad", practicalBooking],
          ["resourceRoadGuide", safeDriving + "/enGuide/selectEnGuide10.do"],
          ["resourceIssue", safeDriving + "/enGuide/selectEnGuide11.do"]
        ]
      }
    ];
    return `${heading("guide", "guideCopy", external("procedure", procedure, "btn"))}
      <section class="panel resource-exchange" aria-labelledby="exchange-title">
        <div><h2 id="exchange-title">${t("resourceExchange")}</h2><p>${t("resourceExchangeCopy")}</p></div>
        ${external("resourceExchangeLink", safeDriving + "/enGuide/selectEnGuide22.do", "btn")}
      </section>
      <ol class="resource-steps">
        ${steps.map(({ title, copy, links }, index) => `<li class="panel resource-step">
          <span class="resource-step-number" aria-hidden="true">${index + 1}</span>
          <div><h2>${t(title)}</h2><p>${t(copy)}</p>
          <div class="actions">${links.map(([label, url]) => external(label, url, "btn")).join("")}</div></div>
        </li>`).join("")}
      </ol>`;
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
      mode, licence, ids: [...new Set(list)], position: 0, answers: {}, checked: {}, questionLang: state.lang,
      deadline: mode === "mock" ? Date.now() + 40 * 60_000 : null
    };
    save();
    go("session");
  }

  function answerKeys(id) {
    const question = bank.get(id);
    return question.answers || [question.answer];
  }

  function selection(value) {
    return Array.isArray(value) ? value : Number.isInteger(value) ? [value] : [];
  }

  function isCorrect(id, value) {
    const selected = selection(value);
    const expected = answerKeys(id);
    return selected.length === expected.length && expected.every(choice => selected.includes(choice));
  }

  function hasAnswer(session, id) {
    return selection(session.answers[id]).length === answerKeys(id).length;
  }

  function choiceText(choices, indices) {
    return indices.map(index => escapeHtml(choices[index])).join(" · ");
  }

  function questionMedia(id, language = state.lang) {
    const question = bank.get(id);
    if (question.image) {
      const context = questionText(id, language).context || [];
      return `<figure class="question-figure">
        <img class="question-media" src="${question.image}" alt="${t("question")} ${question.sourceNum} · KoROAD" loading="lazy">
        ${context.length ? `<figcaption lang="${language}">${context.map(escapeHtml).join(" · ")}</figcaption>` : ""}
      </figure>`;
    }
    if (!question.video) return "";
    const post = videoPosts[question.sourceNum];
    const page = post ? `selectSubExamBoardMovie.do?bbscttSn=${post}&menuCd=MN-PO-1153` : "selectSubExamBoardMovieList.do?menuCd=MN-PO-1153";
    return `<div class="notice">${t("videoQuestion")} ${question.sourceNum} · ${external(post ? "officialVideo" : "officialVideos", videoBoard + page, "text-link")}</div>`;
  }

  function record(id, answer) {
    const previous = state.stats[id] || { attempts: 0, correct: 0 };
    const matched = isCorrect(id, answer);
    state.stats[id] = { attempts: previous.attempts + 1, correct: previous.correct + Number(matched), lastCorrect: matched };
  }

  function sessionPage() {
    const session = state.session;
    if (!session) return `${heading("practice")}<p class="notice">${t("emptySession")}</p>${link("dashboard", "dashboard")}`;
    const isMock = session.mode === "mock";
    const id = session.ids[session.position];
    const question = bank.get(id);
    const preferredLanguage = session.questionLang || state.lang;
    const questionLang = questionLanguageFor(id, preferredLanguage);
    const { stem, choices } = questionText(id, questionLang);
    const selected = selection(session.answers[id]);
    const checked = session.checked[id];
    const answer = answerKeys(id);
    const count = session.ids.filter(questionId => hasAnswer(session, questionId)).length;
    const total = session.ids.length;
    const last = session.position === total - 1;
    const start = Math.floor(session.position / bankPageSize) * bankPageSize;
    const correct = isCorrect(id, selected);
    return `${heading(session.mode, "", button(isMock ? "submit" : "finish", "finish", { style: "secondary" }))}
      <div class="session-layout">
        <section class="panel">
          <div class="session-top"><div class="actions"><span class="pill">${t("question")} ${session.position + 1} / ${total}</span><span class="question-number">#${displayNumber(id)}</span></div>
            <div class="actions">${isMock ? `<span id="timer" class="timer" aria-label="${t("timeLeft")}"></span>` : ""}${bookmark(id)}</div>
          </div>
          <progress class="progress" value="${count}" max="${total}" aria-label="${t("answered")}"></progress>
          <div class="question-language-bar">
            ${languageChoices("question-language", "questionLanguage", questionLang, question)}
            ${!question.sinhala ? `<p role="status">${t(translatingQuestions.has(id) ? "translatingSinhala" : translationErrors.has(id) ? "translationFailed" : "translateSinhalaHint")}</p>` : ""}
            ${question.machineSinhala && questionLang === "si" ? `<p>${t("machineSinhalaNote")}</p>` : ""}
            ${preferredLanguage === "ko" && !question.korean ? `<p>${t("koreanUnavailable")}</p>` : ""}
          </div>
          <h2 class="question" tabindex="-1" lang="${questionLang}">${escapeHtml(stem)}</h2>
          ${questionMedia(id, questionLang)}
          ${answer.length > 1 ? `<p class="section-copy">${t("selectAnswers").replace("{count}", answer.length)}</p>` : ""}
          <div class="options">
            ${choices.map((choice, index) => `<button type="button" class="option ${checked ? answer.includes(index) ? "correct" : selected.includes(index) ? "wrong" : "" : ""}" data-action="answer" data-value="${index}" aria-pressed="${selected.includes(index)}" ${checked ? "disabled" : ""}>
              <span class="option-key">${String.fromCharCode(65 + index)}</span><span lang="${questionLang}">${escapeHtml(choice)}</span>
            </button>`).join("")}
          </div>
          ${checked ? `<div class="feedback ${correct ? "" : "wrong"}" tabindex="-1" role="status"><strong>${t(correct ? "correct" : "incorrect")}</strong> · ${t("answer")} — <span lang="${questionLang}">${choiceText(choices, answer)}</span></div>` : ""}
          <div class="session-controls">
            ${button("previous", "jump", { value: session.position - 1, disabled: !session.position })}
            <div class="actions">
              ${!isMock && !checked ? button("check", "check", { style: "primary", disabled: selected.length !== answer.length }) : ""}
              ${last ? button(isMock ? "submit" : "finish", "finish", { style: !isMock && !checked ? "" : "primary" }) : button("next", "jump", { value: session.position + 1, symbol: "arrow" })}
            </div>
          </div>
        </section>
        <aside class="panel navigator"><h2>${t("answered")} · ${count}/${total}</h2>
          <div class="question-grid">${session.ids.slice(start, start + bankPageSize).map((questionId, offset) => {
            const index = start + offset;
            const answered = hasAnswer(session, questionId);
            return `<button type="button" class="${answered ? "done" : ""}" data-action="jump" data-value="${index}" ${index === session.position ? 'aria-current="true"' : ""} aria-label="${t("question")} ${index + 1}, ${t(answered ? "answered" : "unanswered")}">${index + 1}</button>`;
          }).join("")}</div>
          ${total <= bankPageSize ? "" : `<div class="actions bank-pagination">
            ${button("previous", "jump", { value: start - bankPageSize, disabled: start === 0 })}
            ${button("next", "jump", { value: start + bankPageSize, disabled: start + bankPageSize >= total })}
          </div>`}
        </aside>
      </div>`;
  }

  function finish(expired = false) {
    const session = state.session;
    if (!session) return;
    const answered = session.ids.filter(id => hasAnswer(session, id)).length;
    if (!expired && answered < session.ids.length && !window.confirm(t("submitConfirm"))) return;
    let correct = 0;
    for (const id of session.ids) {
      if (!hasAnswer(session, id)) continue;
      const answer = session.answers[id];
      if (!session.checked[id]) record(id, answer);
      if (isCorrect(id, answer)) correct++;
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
    const missed = item.ids.filter(id => !isCorrect(id, item.answers[id]));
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
          const language = questionLanguageFor(id, item.questionLang || state.lang);
          const { stem, choices } = questionText(id, language);
          const choice = selection(item.answers[id]);
          const status = !hasAnswer(item, id) ? "unanswered" : isCorrect(id, choice) ? "correct" : "incorrect";
          return `<details class="result-row"><summary>#${displayNumber(id)} · <span lang="${language}">${escapeHtml(stem)}</span> <span class="pill">${t(status)}</span></summary>
            ${questionMedia(id, language)}${choice.length ? `<p>${t("yourAnswer")} — <span lang="${language}">${choiceText(choices, choice)}</span></p>` : ""}<p>${t("answer")} — <span lang="${language}">${choiceText(choices, answerKeys(id))}</span></p></details>`;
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
    if (["answer", "check", "jump", "finish", "question-language"].includes(action) && (!session || (session.deadline && session.deadline <= Date.now()))) {
      tick();
      return;
    }
    switch (action) {
      case "site-language":
        if (!Object.hasOwn(languages, value)) return;
        state.lang = value;
        bankPage = 0;
        save();
        render();
        break;
      case "question-language":
        if (!Object.hasOwn(languages, value)) return;
        session.questionLang = value;
        save();
        if (value === "si" && !bank.get(id).sinhala) {
          translateSinhala(id);
          return;
        }
        render();
        break;
      case "open-sinhala-bank":
        state.lang = "si";
        bankPage = 0;
        query = "";
        filter = "all";
        save();
        go("practice");
        return;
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
        startSession("quick", shuffled(availableIds()).slice(0, 10));
        return;
      case "full":
        startSession("practice", availableIds());
        return;
      case "single": {
        const ordered = getRoute() === "practice" && filter === "all" ? availableIds() : [];
        const index = ordered.indexOf(number);
        startSession("practice", index >= 0 ? ordered.slice(index) : [number]);
        return;
      }
      case "retry":
        startSession("mistakes", missedIds());
        return;
      case "saved":
        startSession("saved", savedIds());
        return;
      case "retry-result": {
        const item = state.history.find(result => result.date === state.result) || state.history[0];
        if (item) startSession("mistakes", item.ids.filter(questionId => !isCorrect(questionId, item.answers[questionId])));
        return;
      }
      case "filter":
        filter = value;
        bankPage = 0;
        render();
        break;
      case "bank-page":
        bankPage = number;
        render();
        document.querySelector(".bank-question")?.focus();
        return;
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
      case "answer": {
        if (session.checked[id]) return;
        const expected = answerKeys(id).length;
        const current = selection(session.answers[id]);
        if (expected === 1) session.answers[id] = number;
        else if (current.includes(number)) session.answers[id] = current.filter(choice => choice !== number);
        else if (current.length < expected) session.answers[id] = [...current, number];
        else return;
        save();
        render();
        break;
      }
      case "check":
        if (session.mode === "mock" || session.checked[id] || !hasAnswer(session, id)) return;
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
    bankPage = 0;
    document.querySelector("#bank-list").innerHTML = bankResults();
  });

  app.addEventListener("change", event => {
    const { id, value, name } = event.target;
    if (name === "licence") mockClass = Number(value);
    if (id === "language" && Object.hasOwn(languages, value)) {
      state.lang = value;
      bankPage = 0;
      save();
      render();
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  });

  app.addEventListener("submit", event => {
    if (event.target.id !== "mock-setup") return;
    event.preventDefault();
    const eligible = availableIds().filter(id => !bank.get(id).video && displayNumber(id) <= 1000);
    const first = eligible.find(id => bank.get(id).image);
    const selected = first === undefined ? shuffled(eligible).slice(0, 40) : [first, ...shuffled(eligible.filter(id => id !== first)).slice(0, 39)];
    startSession("mock", selected, mockClass);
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
