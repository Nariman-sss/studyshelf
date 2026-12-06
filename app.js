/*
  Student Names: Shukirbek Omar, Takhmina, Nariman
  Student IDs: 240116039, 240116063, 240116016
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

(() => {
  'use strict';

  // ======================================================================
  // ===== ZONE 0 — SHARED CONFIG, DOM REFERENCES & STATE =====
  // Owners: Omar (API URLs, limits) · Takhmina (storage keys, els for list/modal) · Nariman (SEED_RECOMMENDATIONS, validation els).
  // Shared block: change only through a Pull Request reviewed by all three members.
  // ======================================================================
  // 
  
    const OPEN_LIBRARY_SEARCH_URL = "https://openlibrary.org/search.json";
  const OPEN_LIBRARY_BASE_URL = "https://openlibrary.org";
  const OPEN_LIBRARY_COVER_URL = "https://covers.openlibrary.org/b/id";
  const ARCHIVE_DETAILS_URL = "https://archive.org/details";
  const ARCHIVE_EMBED_URL = "https://archive.org/embed";

  const STORAGE_KEYS = {
    readingList: "studyshelf_reading_list_v1",
    recommendations: "studyshelf_recommendations_v1",
    recentSearch: "studyshelf_recent_search_v1",
  };

  const SEARCH_LIMIT = 12;
  const PAGE_STEP = 4;
  const MIN_QUERY_LENGTH = 3;
  const REQUEST_TIMEOUT_MS = 10000;
  const MINUTES_PER_PAGE = 2;
  const COVER_TONE_COUNT = 5;

  const SUBJECT_LABELS = {
    programming: "Programming",
    mathematics: "Mathematics",
    science: "Science",
    history: "History",
    education: "Education",
  };

  const LANGUAGE_LABELS = {
    eng: "English",
    rus: "Русский",
    kaz: "Қазақша",
  };

  const SEED_RECOMMENDATIONS = [
    {
      id: "seed-eloquent-js",
      name: "Amina S.",
      title: "Eloquent JavaScript",
      course: "Web Programming",
      reason: "Clear explanations of functions, DOM manipulation, and async JavaScript with practical exercises.",
      helpfulCount: 5,
      helpfulByUser: false,
      submittedAt: "2026-11-12T10:00:00.000Z",
    },
    {
      id: "seed-grokking-algos",
      name: "Daniyar K.",
      title: "Grokking Algorithms",
      course: "Algorithms",
      reason: "Illustrated step-by-step walkthroughs of sorting, recursion, and graph traversal before midterms.",
      helpfulCount: 4,
      helpfulByUser: false,
      submittedAt: "2026-11-15T14:30:00.000Z",
    },
    {
      id: "seed-designing-data",
      name: "Madina T.",
      title: "Database Systems",
      course: "Databases",
      reason: "Great reference for normalization, SQL joins, and indexing when preparing lab assignments.",
      helpfulCount: 3,
      helpfulByUser: false,
      submittedAt: "2026-11-18T09:15:00.000Z",
    },
  ];

  const els = {
    navListCount: document.getElementById("nav-list-count"),
    searchForm: document.getElementById("search-form"),
    q: document.getElementById("q"),
    qError: document.getElementById("q-error"),
    subject: document.getElementById("subject"),
    language: document.getElementById("language"),
    topicChips: document.getElementById("topic-chips"),
    onlyReadable: document.getElementById("only-readable"),
    sortResults: document.getElementById("sort-results"),
    resultsTitle: document.getElementById("results-title"),
    resultsCount: document.getElementById("results-count"),
    status: document.getElementById("status"),
    results: document.getElementById("results"),
    showMoreBtn: document.getElementById("show-more-btn"),
    listFilters: document.getElementById("list-filters"),
    listEmpty: document.getElementById("list-empty"),
    readingList: document.getElementById("reading-list"),
    planForm: document.getElementById("plan-form"),
    planBook: document.getElementById("plan-book"),
    planBookError: document.getElementById("plan-book-error"),
    planPages: document.getElementById("plan-pages"),
    planPagesError: document.getElementById("plan-pages-error"),
    exam: document.getElementById("exam"),
    examError: document.getElementById("exam-error"),
    minutes: document.getElementById("minutes"),
    minutesError: document.getElementById("minutes-error"),
    planResult: document.getElementById("plan-result"),
    planActions: document.getElementById("plan-actions"),
    copyPlanBtn: document.getElementById("copy-plan-btn"),
    downloadIcsBtn: document.getElementById("download-ics-btn"),
    recommendForm: document.getElementById("recommend-form"),
    name: document.getElementById("name"),
    nameError: document.getElementById("name-error"),
    email: document.getElementById("email"),
    emailError: document.getElementById("email-error"),
    title: document.getElementById("title"),
    titleError: document.getElementById("title-error"),
    course: document.getElementById("course"),
    courseError: document.getElementById("course-error"),
    reason: document.getElementById("reason"),
    reasonError: document.getElementById("reason-error"),
    formSuccess: document.getElementById("form-success"),
    recCourseFilter: document.getElementById("rec-course-filter"),
    recommendationsList: document.getElementById("recommendations-list"),
    bookModal: document.getElementById("book-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalSubtitle: document.getElementById("modal-subtitle"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalMeta: document.getElementById("modal-meta"),
    modalStatus: document.getElementById("modal-status"),
    modalDescription: document.getElementById("modal-description"),
    modalSubjects: document.getElementById("modal-subjects"),
    modalLinks: document.getElementById("modal-links"),
    modalReaderWrap: document.getElementById("modal-reader-wrap"),
    modalReaderNote: document.getElementById("modal-reader-note"),
    modalToggleReaderBtn: document.getElementById("modal-toggle-reader-btn"),
    modalReaderFrame: document.getElementById("modal-reader-frame"),
    modalSaveBtn: document.getElementById("modal-save-btn"),
    modalRecommendBtn: document.getElementById("modal-recommend-btn"),
    modalOpenLibraryLink: document.getElementById("modal-openlibrary-link"),
  };

  function normalizeStoredReadingItem(item) {
    if (!item || typeof item !== "object") return null;
    const pages = Number.isInteger(item.pages) && item.pages > 0 ? item.pages : null;
    const rawRead = Number.isFinite(Number(item.pagesRead)) ? Math.max(0, Math.floor(Number(item.pagesRead))) : 0;
    const pagesRead = pages ? Math.min(rawRead, pages) : rawRead;
    return {
      key: String(item.key || ""),
      title: String(item.title || "Untitled book"),
      author: String(item.author || "Unknown author"),
      year: Number.isInteger(item.year) ? item.year : null,
      pages,
      pagesRead,
      coverId: Number.isInteger(item.coverId) ? item.coverId : null,
      iaId: typeof item.iaId === "string" && item.iaId ? item.iaId : null,
      ebookAccess: item.ebookAccess || "catalog",
      status: item.status === "read" ? "read" : "reading",
    };
  }

  function loadStoredReadingList() {
    const raw = loadFromStorage(STORAGE_KEYS.readingList, []);
    return raw.map(normalizeStoredReadingItem).filter((item) => item && item.key);
  }

  function loadStoredRecentSearch() {
    const raw = loadFromStorage(STORAGE_KEYS.recentSearch, []);
    return raw.map(normalizeStoredReadingItem).filter((item) => item && item.key);
  }

  function loadStoredRecommendations() {
    const raw = loadFromStorage(STORAGE_KEYS.recommendations, null);
    if (!raw || raw.length === 0) {
      saveToStorage(STORAGE_KEYS.recommendations, SEED_RECOMMENDATIONS);
      return SEED_RECOMMENDATIONS.map((item) => ({ ...item }));
    }
    return raw.map((item, idx) => ({
      id: item.id || `rec-${idx}`,
      name: String(item.name || "Student"),
      title: String(item.title || "Untitled book"),
      course: String(item.course || "Other"),
      reason: String(item.reason || ""),
      helpfulCount: Number.isFinite(Number(item.helpfulCount)) ? Number(item.helpfulCount) : 0,
      helpfulByUser: Boolean(item.helpfulByUser),
      submittedAt: item.submittedAt || new Date().toISOString(),
    }));
  }

  const state = {
    searchResults: loadStoredRecentSearch(),
    totalFound: 0,
    visibleCount: PAGE_STEP,
    readingList: loadStoredReadingList(),
    listFilter: "all",
    recommendations: loadStoredRecommendations(),
    activeController: null,
    modalController: null,
    lastSearchParams: null,
    selectedPlanBookKey: "",
    currentPlan: null,
    modalBook: null,
    lastModalTrigger: null,
  };

  
  // ===== ZONE 1 — SHARED FORM-VALIDATION ENGINE =====
  // Owner: Nariman
  // Used by the recommend form (Zone 6) and the reading plan form (Zone 5).

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    if (message) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      errorEl.textContent = ""; 
    }
  }

  function validateFields(rules) {
    let firstInvalid = null;
    for (const { input, errorEl, validate } of rules) {
      const message = validate(input.value);
      setFieldError(input, errorEl, message);
      if (message && !firstInvalid) {
        firstInvalid = input;
      }
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function bindLiveErrorClear(rules) {
    for (const { input, errorEl, validate } of rules) {
      const eventName = input.tagName === "SELECT" || input.type === "date" ? "change" : "input";
      input.addEventListener(eventName, () => {
        if (!input.classList.contains("is-invalid")) return;
        if (!validate(input.value)) {
          setFieldError(input, errorEl, "");
        }
      });
    }
  }

  // ======================================================================
  // ===== ZONE 2 — SEARCH, BOOK CARDS & OPEN LIBRARY SEARCH API =====
  // Owner: Omar (Shukirbek Omar)
  // fetch + async/await + AbortController, loading/success/empty/error states, book cards, sorting, Show more, quick-topic chips.
  // ======================================================================
  // 

 function pickCoverToneClass(title) {
    let hash = 0;
    for (let i = 0; i < title.length; i += 1) {
      hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
    }
    return `cover-tone-${hash % COVER_TONE_COUNT}`;
  }

  function resolveEbookAccess(doc) {
    if (doc.ebook_access === "public" || doc.public_scan_b === true) return "public";
    if (doc.ebook_access === "borrowable") return "borrowable";
    return "catalog";
  }

  function normalizeBook(doc) {
    const title = (doc.title || "Untitled book").trim();
    const author = Array.isArray(doc.author_name) && doc.author_name.length > 0
      ? doc.author_name.slice(0, 2).join(", ")
      : "Unknown author";
    const year = Number.isInteger(doc.first_publish_year) ? doc.first_publish_year : null;
    const pages = Number.isInteger(doc.number_of_pages_median) && doc.number_of_pages_median > 0
      ? doc.number_of_pages_median
      : null;
    const coverId = Number.isInteger(doc.cover_i) && doc.cover_i > 0 ? doc.cover_i : null;
    const iaId = Array.isArray(doc.ia) && doc.ia.length > 0 ? String(doc.ia[0]) : null;
    const ebookAccess = resolveEbookAccess(doc);
    const key = doc.key || `${title.toLowerCase()}::${author.toLowerCase()}`;

    return { key, title, author, year, pages, coverId, iaId, ebookAccess };
  }

  function findBookByKey(key) {
    return (
      state.readingList.find((book) => book.key === key) ||
      state.searchResults.find((book) => book.key === key) ||
      null
    );
  }

  function buildSearchLabel({ query, subject, language }) {
    const parts = [];
    if (query) parts.push(`“${query}”`);
    if (subject && SUBJECT_LABELS[subject]) {
      parts.push(query ? `in ${SUBJECT_LABELS[subject]}` : SUBJECT_LABELS[subject]);
    }
    if (language && LANGUAGE_LABELS[language]) {
      parts.push(`(${LANGUAGE_LABELS[language]})`);
    }
    return parts.join(" ") || "books";
  }

function showStatus(box, { type, heading, message, showRetry = false }) {
    if (!box) return;
    box.hidden = false;
    box.className = type === "error" ? "status-box status--error" : "status-box";
    box.replaceChildren();

    if (type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      box.appendChild(spinner);
    }

    const titleEl = document.createElement("strong");
    titleEl.textContent = heading;
    box.appendChild(titleEl);

    const bodyEl = document.createElement("p");
    bodyEl.textContent = message;
    box.appendChild(bodyEl);

    if (showRetry && state.lastSearchParams) {
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn-secondary";
      retryBtn.textContent = "Try again";
      retryBtn.addEventListener("click", () => searchBooks(state.lastSearchParams));
      box.appendChild(retryBtn);
    }
  }

   function hideStatus(box) {
    if (!box) return;
    box.hidden = true;
    box.className = "status-box";
    box.replaceChildren();
  }


  function createBadge(text, extraClass = "") {
    const badge = document.createElement("span");
    badge.className = extraClass ? `badge ${extraClass}` : "badge";
    badge.textContent = text;
    return badge;
  }

   function createAccessBadge(book) {
    if (book.iaId && book.ebookAccess === "public") {
      return createBadge("Free in portal", "badge--public");
    }
    if (book.iaId && book.ebookAccess === "borrowable") {
      return createBadge("Preview / Borrow", "badge--borrow");
    }
    if (book.iaId) {
      return createBadge("Readable preview", "badge--borrow");
    }
    return createBadge("Catalog entry", "badge--catalog");
  }

   function createPlaceholderCover(title) {
    const placeholder = document.createElement("div");
    placeholder.className = `book-cover--placeholder ${pickCoverToneClass(title)}`;
    placeholder.textContent = title;
    return placeholder;
  }

    function createBookCard(book) {
    const card = document.createElement("article");
    card.className = "book-card";

    if (book.coverId) {
      const img = document.createElement("img");
      img.className = "book-cover";
      img.src = `${OPEN_LIBRARY_COVER_URL}/${book.coverId}-L.jpg?default=false`;
      img.alt = `Cover of ${book.title}`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.replaceWith(createPlaceholderCover(book.title));
      });
      card.appendChild(img);
    } else {
      card.appendChild(createPlaceholderCover(book.title));
    }

    const body = document.createElement("div");
    body.className = "book-body";

    const titleEl = document.createElement("h3");
    titleEl.textContent = book.title;
    body.appendChild(titleEl);

    const authorEl = document.createElement("p");
    authorEl.className = "book-author";
    authorEl.textContent = book.author;
    body.appendChild(authorEl);

    const badgeRow = document.createElement("div");
    badgeRow.className = "badge-row";
    if (book.year) {
      badgeRow.appendChild(createBadge(String(book.year)));
    }
    badgeRow.appendChild(createAccessBadge(book));
    body.appendChild(badgeRow);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = book.iaId ? "btn-secondary btn-primary-soft" : "btn-secondary";
    openBtn.textContent = book.iaId ? "Read now" : "Details";
    openBtn.addEventListener("click", () => openBookModal(book, openBtn));
    actions.appendChild(openBtn);

    const saved = isBookSaved(book.key);
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = saved ? "btn-secondary is-saved" : "btn-secondary";
    saveBtn.dataset.saveKey = book.key;
    saveBtn.setAttribute("aria-pressed", String(saved));
    saveBtn.textContent = saved ? "Saved" : "Save";
    saveBtn.addEventListener("click", () => toggleSaveBook(book));
    actions.appendChild(saveBtn);

    body.appendChild(actions);
    card.appendChild(body);
    return card;
  }

   function getFilteredAndSortedSearchResults() {
    let items = [...state.searchResults];
    if (els.onlyReadable && els.onlyReadable.checked) {
      items = items.filter((book) => Boolean(book.iaId));
    }

    const mode = els.sortResults ? els.sortResults.value : "relevance";
    if (mode === "readable-first") {
      const rank = (book) => {
        if (book.iaId && book.ebookAccess === "public") return 3;
        if (book.iaId) return 2;
        return 1;
      };
      return items.sort((a, b) => rank(b) - rank(a));
    }
    if (mode === "year-desc") {
      return items.sort((a, b) => (b.year || -Infinity) - (a.year || -Infinity));
    }
    if (mode === "year-asc") {
      return items.sort((a, b) => (a.year || Infinity) - (b.year || Infinity));
    }
    if (mode === "title-asc") {
      return items.sort((a, b) => a.title.localeCompare(b.title));
    }
    return items;
  }

   function renderVisibleSearchResults() {
    if (!els.results) return;

    const filtered = getFilteredAndSortedSearchResults();
    if (filtered.length === 0) {
      els.resultsCount.textContent = "0 books shown";
      els.results.replaceChildren();
      els.showMoreBtn.hidden = true;

      if (state.searchResults.length > 0 && els.onlyReadable && els.onlyReadable.checked) {
        showStatus(els.status, {
          type: "empty",
          heading: "No in-portal readers in this batch",
          message: "Uncheck “Only books readable in portal” or try another topic.",
        });
      } else {
        const label = state.lastSearchParams?.query
          ? `“${state.lastSearchParams.query}”`
          : buildSearchLabel(state.lastSearchParams || {});
        showStatus(els.status, {
          type: "empty",
          heading: "No results",
          message: `No books found for ${label}. Try a different topic.`,
        });
      }
      return;
    }

    hideStatus(els.status);
    const visibleItems = filtered.slice(0, state.visibleCount);
    const total = els.onlyReadable && els.onlyReadable.checked
      ? filtered.length
      : (Number.isInteger(state.totalFound) && state.totalFound >= filtered.length ? state.totalFound : filtered.length);

    els.resultsCount.textContent = `${visibleItems.length} of ${total.toLocaleString()} books shown`;

    const fragment = document.createDocumentFragment();
    for (const book of visibleItems) {
      fragment.appendChild(createBookCard(book));
    }
    els.results.replaceChildren(fragment);

    const remaining = filtered.length - visibleItems.length;
    els.showMoreBtn.hidden = remaining <= 0;
    if (remaining > 0) {
      els.showMoreBtn.textContent = `Show more (${remaining} left)`;
    }
  }


   async function searchBooks(params) {
    if (!els.results) return;
    state.lastSearchParams = params;
    state.visibleCount = PAGE_STEP;

    if (state.activeController) {
      state.activeController.abort();
    }

    const controller = new AbortController();
    state.activeController = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    els.resultsTitle.textContent = `Results for ${buildSearchLabel(params)}`;
    els.resultsCount.textContent = "";
    els.results.replaceChildren();
    els.showMoreBtn.hidden = true;
    showStatus(els.status, {
      type: "loading",
      heading: "Loading",
      message: "Searching Open Library…",
    });

    const queryParts = [];
    if (params.query) queryParts.push(params.query);
    if (params.subject) queryParts.push(`subject:${params.subject}`);
    if (params.language) queryParts.push(`language:${params.language}`);

    const url = new URL(OPEN_LIBRARY_SEARCH_URL);
    url.searchParams.set("q", queryParts.join(" "));
    url.searchParams.set("limit", String(SEARCH_LIMIT));
    url.searchParams.set(
      "fields",
      "key,title,author_name,first_publish_year,cover_i,number_of_pages_median,ia,ebook_access,public_scan_b,has_fulltext"
    );

    try {
      const response = await fetch(url.toString(), { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Open Library responded with HTTP ${response.status}`);
      }
      const data = await response.json();
      state.searchResults = Array.isArray(data.docs) ? data.docs.map(normalizeBook) : [];
      state.totalFound = Number.isInteger(data.numFound) ? data.numFound : state.searchResults.length;
      saveToStorage(STORAGE_KEYS.recentSearch, state.searchResults);
      renderVisibleSearchResults();
    } catch (error) {
      if (error.name === "AbortError" && !timedOut) {
        return;
      }
      els.resultsCount.textContent = "";
      els.results.replaceChildren();
      els.showMoreBtn.hidden = true;
      showStatus(els.status, {
        type: "error",
        heading: "Error",
        message: "Couldn’t reach Open Library. Check your connection and try again.",
        showRetry: true,
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (state.activeController === controller) {
        state.activeController = null;
      }
    }
  }


function syncActiveTopicChip(activeTopic) {
    if (!els.topicChips) return;
    const normalized = activeTopic.trim().toLowerCase();
    const chips = els.topicChips.querySelectorAll(".chip-btn");
    for (const chip of chips) {
      const isMatch = chip.dataset.topic.toLowerCase() === normalized;
      chip.classList.toggle("is-active", isMatch);
      chip.setAttribute("aria-pressed", String(isMatch));
    }
  }

  function setupSearchControls() {
    const searchRules = [
      {
        input: els.q,
        errorEl: els.qError,
                validate: (val) => {
          const text = val.trim();
          if (!text && !els.subject.value) return "Please enter a topic or book title.";
          if (text && text.length < MIN_QUERY_LENGTH) return `Enter at least ${MIN_QUERY_LENGTH} characters.`;
          if (text && /^\d+$/.test(text)) return "Use a topic or title, not only digits.";
          return "";
        },
      },
    ];

    bindLiveErrorClear(searchRules);
    els.q.addEventListener("input", () => syncActiveTopicChip(els.q.value));

    els.subject.addEventListener("change", () => {
      if (els.subject.value) {
        setFieldError(els.q, els.qError, "");
      }
    });

    els.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateFields(searchRules)) return;
      searchBooks({
        query: els.q.value.trim(),
        subject: els.subject.value,
        language: els.language.value,
      });
    });

    els.topicChips.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip-btn");
      if (!chip) return;
      const topic = chip.dataset.topic || "";
      els.q.value = topic;
      setFieldError(els.q, els.qError, "");
      syncActiveTopicChip(topic);
      searchBooks({
        query: topic,
        subject: els.subject.value,
        language: els.language.value,
      });
    });

    if (els.onlyReadable) {
      els.onlyReadable.addEventListener("change", () => {
        state.visibleCount = PAGE_STEP;
        renderVisibleSearchResults();
      });
    }

    els.sortResults.addEventListener("change", () => {
      if (state.searchResults.length > 0) {
        renderVisibleSearchResults();
      }
    });

    els.showMoreBtn.addEventListener("click", () => {
      state.visibleCount += PAGE_STEP;
      renderVisibleSearchResults();
    });
  }

  
  // ===== ZONE 3 — LOCAL STORAGE, MY READING LIST & PAGE PROGRESS =====
  // Owner: Takhmina
  function loadFromStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveToStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode errors so UI stays responsive.
    }
  }

  function updateNavListCount() {
    if (!els.navListCount) return;
    const count = state.readingList.length;
    els.navListCount.textContent = String(count);
    els.navListCount.hidden = count === 0;
  }

  function isBookSaved(key) {
    return state.readingList.some((book) => book.key === key);
  }

  function syncAllSaveButtons() {
    if (els.results) {
      const buttons = els.results.querySelectorAll("button[data-save-key]");
      for (const btn of buttons) {
        const saved = isBookSaved(btn.dataset.saveKey);
        btn.textContent = saved ? "Saved" : "Save";
        btn.classList.toggle("is-saved", saved);
        btn.setAttribute("aria-pressed", String(saved));
      }
    }

    if (state.modalBook && els.modalSaveBtn) {
      const modalSaved = isBookSaved(state.modalBook.key);
      els.modalSaveBtn.textContent = modalSaved ? "Saved in My List" : "Save to My List";
      els.modalSaveBtn.classList.toggle("is-saved", modalSaved);
      els.modalSaveBtn.setAttribute("aria-pressed", String(modalSaved));
    }
  }

  function toggleSaveBook(book) {
    const existingIndex = state.readingList.findIndex((item) => item.key === book.key);
    if (existingIndex >= 0) {
      state.readingList.splice(existingIndex, 1);
    } else {
      state.readingList.unshift({
        key: book.key,
        title: book.title,
        author: book.author,
        year: book.year,
        pages: book.pages,
        pagesRead: 0,
        coverId: book.coverId || null,
        iaId: book.iaId || null,
        ebookAccess: book.ebookAccess || "catalog",
        status: "reading",
      });
    }
    saveToStorage(STORAGE_KEYS.readingList, state.readingList);
    updateNavListCount();
    renderReadingList();
    syncAllSaveButtons();
    renderPlanBookOptions();
  }
  function renderReadingList() {
    if (!els.readingList || !els.listEmpty) return;
    updateFilterTabsUI();

    if (state.readingList.length === 0) {
      els.listEmpty.replaceChildren();
      els.listEmpty.append("No saved books yet. ");
      const searchLink = document.createElement("a");
      searchLink.href = "index.html";
      searchLink.textContent = "Search books";
      els.listEmpty.appendChild(searchLink);
      els.listEmpty.append(" and press Save to add them here.");
      els.listEmpty.hidden = false;
      els.readingList.replaceChildren();
      return;
    }

    const filtered = state.readingList.filter((book) => {
      if (state.listFilter === "all") return true;
      return book.status === state.listFilter;
    });

    if (filtered.length === 0) {
      const label = state.listFilter === "read" ? "Read" : "Reading";
      els.listEmpty.textContent = `No books in “${label}” yet.`;
      els.listEmpty.hidden = false;
      els.readingList.replaceChildren();
      return;
    }

    els.listEmpty.hidden = true;
    const fragment = document.createDocumentFragment();

    filtered.forEach((book, index) => {
      const item = document.createElement("li");
      item.className = "reading-item";

      const top = document.createElement("div");
      top.className = "reading-item-top";

      const info = document.createElement("div");
      info.className = "reading-info";

      const titleEl = document.createElement("strong");
      titleEl.textContent = book.title;
      info.appendChild(titleEl);

      const authorEl = document.createElement("div");
      authorEl.className = "muted";
      authorEl.textContent = book.author;
      info.appendChild(authorEl);

      const actions = document.createElement("div");
      actions.className = "reading-actions";

      const isRead = book.status === "read";
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = isRead ? "Read" : "Reading";
      actions.appendChild(tag);

      if (book.iaId && els.bookModal) {
        const readBtn = document.createElement("button");
        readBtn.type = "button";
        readBtn.className = "btn-secondary";
        readBtn.textContent = "Open";
        readBtn.addEventListener("click", () => openBookModal(book, readBtn));
        actions.appendChild(readBtn);
      }

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "btn-secondary";
      toggleBtn.textContent = isRead ? "Mark as reading" : "Mark as read";
      toggleBtn.addEventListener("click", () => toggleBookReadStatus(book.key));
      actions.appendChild(toggleBtn);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-secondary";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => removeBookFromList(book.key));
      actions.appendChild(removeBtn);

      top.appendChild(info);
      top.appendChild(actions);
      item.appendChild(top);
      item.appendChild(createReadingProgressSection(book, index));
      fragment.appendChild(item);
    });

    els.readingList.replaceChildren(fragment);
  }
  function toggleBookReadStatus(key) {
    const target = state.readingList.find((item) => item.key === key);
    if (!target) return;
    target.status = target.status === "read" ? "reading" : "read";
    if (target.status === "read" && target.pages) {
      target.pagesRead = target.pages;
    }
    saveToStorage(STORAGE_KEYS.readingList, state.readingList);
    renderReadingList();
    recalculatePlanIfActive(key);
  }

  function removeBookFromList(key) {
    state.readingList = state.readingList.filter((item) => item.key !== key);
    saveToStorage(STORAGE_KEYS.readingList, state.readingList);
    updateNavListCount();
    renderReadingList();
    syncAllSaveButtons();
    renderPlanBookOptions();
    recalculatePlanIfActive(key);
  }

  function updateFilterTabsUI() {
    if (!els.listFilters) return;
    const totalCount = state.readingList.length;
    const readCount = state.readingList.filter((item) => item.status === "read").length;
    const readingCount = totalCount - readCount;
    const counts = {
      all: `All (${totalCount})`,
      reading: `Reading (${readingCount})`,
      read: `Read (${readCount})`,
    };

    const buttons = els.listFilters.querySelectorAll(".filter-tab");
    for (const btn of buttons) {
      const filter = btn.dataset.filter;
      const isActive = filter === state.listFilter;
      btn.textContent = counts[filter] || btn.textContent;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    }
  }

  function setupReadingListControls() {
    if (!els.listFilters) return;
    els.listFilters.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-tab");
      if (!btn) return;
      state.listFilter = btn.dataset.filter || "all";
      renderReadingList();
    });
  }
  function updateBookProgress(key, nextPagesRead) {
    const target = state.readingList.find((item) => item.key === key);
    if (!target) return;

    const cleanPages = Math.max(0, Math.floor(Number(nextPagesRead) || 0));
    target.pagesRead = target.pages ? Math.min(cleanPages, target.pages) : cleanPages;

    if (target.pages && target.pagesRead >= target.pages) {
      target.status = "read";
    } else if (target.status === "read" && target.pages && target.pagesRead < target.pages) {
      target.status = "reading";
    }

    saveToStorage(STORAGE_KEYS.readingList, state.readingList);
    renderReadingList();
    recalculatePlanIfActive(key);
  }

  function focusPlanPagesForBook(bookKey) {
    if (!els.planBook || !els.planPages) return;
    els.planBook.value = bookKey;
    syncPlanPagesForBook(bookKey);
    els.planPages.focus();
  }

  function createReadingProgressSection(book, index) {
    const wrap = document.createElement("div");
    wrap.className = "reading-progress-wrap";

    const meta = document.createElement("div");
    meta.className = "reading-progress-meta";

    const labelText = document.createElement("span");
    const percentText = document.createElement("span");

    if (book.pages) {
      const pct = Math.min(100, Math.round((book.pagesRead / book.pages) * 100));
      labelText.textContent = `Progress: ${book.pagesRead} / ${book.pages} pages`;
      percentText.textContent = `${pct}%`;
    } else {
      labelText.textContent = `Pages read: ${book.pagesRead}`;
      percentText.textContent = "Total pages not set";
    }
    meta.appendChild(labelText);
    meta.appendChild(percentText);
    wrap.appendChild(meta);

    const progress = document.createElement("progress");
    progress.className = "reading-progress";
    if (book.pages) {
      progress.max = book.pages;
      progress.value = Math.min(book.pagesRead, book.pages);
    } else {
      progress.max = 100;
      progress.value = book.pagesRead > 0 ? 50 : 0;
    }
    wrap.appendChild(progress);

    const controls = document.createElement("div");
    controls.className = "reading-progress-controls";

    const inputId = `pages-read-${index}`;
    const inputLabel = document.createElement("label");
    inputLabel.className = "sr-only";
    inputLabel.htmlFor = inputId;
    inputLabel.textContent = `Pages read for ${book.title}`;
    controls.appendChild(inputLabel);

    const pagesInput = document.createElement("input");
    pagesInput.id = inputId;
    pagesInput.className = "reading-pages-input";
    pagesInput.type = "number";
    pagesInput.min = "0";
    if (book.pages) pagesInput.max = String(book.pages);
    pagesInput.value = String(book.pagesRead);
    pagesInput.addEventListener("change", () => updateBookProgress(book.key, pagesInput.value));
    pagesInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        updateBookProgress(book.key, pagesInput.value);
      }
    });
    controls.appendChild(pagesInput);

    const addTenBtn = document.createElement("button");
    addTenBtn.type = "button";
    addTenBtn.className = "btn-mini";
    addTenBtn.textContent = "+20 pp";
    addTenBtn.addEventListener("click", () => updateBookProgress(book.key, book.pagesRead + 20));
    controls.appendChild(addTenBtn);

    if (!book.pages && els.planForm) {
      const setPagesBtn = document.createElement("button");
      setPagesBtn.type = "button";
      setPagesBtn.className = "btn-mini";
      setPagesBtn.textContent = "Set pages";
      setPagesBtn.addEventListener("click", () => focusPlanPagesForBook(book.key));
      controls.appendChild(setPagesBtn);
    }

    wrap.appendChild(controls);
    return wrap;
  }
  // ===== ZONE 4 — BOOK DETAILS MODAL, WORKS API & IN-PORTAL READER =====
  // Owner: Takhmina

  function recommendBookFromModal() {
    if (!state.modalBook) return;
    const titleToRecommend = state.modalBook.title;
    closeBookModal();
    window.location.href = `recommend.html?book=${encodeURIComponent(titleToRecommend)}`;
  }

  function openBookModal(book, triggerEl = null) {
    if (!els.bookModal) return;
    state.lastModalTrigger = triggerEl || document.activeElement;
    state.modalBook = book;
    els.modalTitle.textContent = book.title;
    els.modalSubtitle.textContent = book.author;

    els.modalMeta.replaceChildren();
    if (book.year) els.modalMeta.appendChild(createBadge(String(book.year)));
    if (book.pages) els.modalMeta.appendChild(createBadge(`${book.pages} pages`, "badge--catalog"));
    els.modalMeta.appendChild(createAccessBadge(book));

    els.modalOpenLibraryLink.href = book.key.startsWith("/")
      ? `${OPEN_LIBRARY_BASE_URL}${book.key}`
      : OPEN_LIBRARY_BASE_URL;

    syncAllSaveButtons();
    setReaderVisible(Boolean(book.iaId), book.iaId, book.ebookAccess);

    if (typeof els.bookModal.showModal === "function") {
      els.bookModal.showModal();
    } else {
      els.bookModal.setAttribute("open", "");
    }
    loadWorkDetailsIntoModal(book);
  }

  function closeBookModal() {
    if (!els.bookModal) return;
    if (state.modalController) {
      state.modalController.abort();
      state.modalController = null;
    }
    els.modalReaderFrame.src = "about:blank";
    state.modalBook = null;
    if (els.bookModal.open && typeof els.bookModal.close === "function") {
      els.bookModal.close();
    } else {
      els.bookModal.removeAttribute("open");
    }
    if (state.lastModalTrigger && typeof state.lastModalTrigger.focus === "function") {
      state.lastModalTrigger.focus();
      state.lastModalTrigger = null;
    }
  }

  function setupModalControls() {
    if (!els.bookModal) return;
    els.modalCloseBtn.addEventListener("click", closeBookModal);
    els.bookModal.addEventListener("click", (event) => {
      if (event.target === els.bookModal) {
        closeBookModal();
      }
    });
    els.bookModal.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeBookModal();
    });
    els.modalSaveBtn.addEventListener("click", () => {
      if (state.modalBook) {
        toggleSaveBook(state.modalBook);
      }
    });
    els.modalRecommendBtn.addEventListener("click", recommendBookFromModal);
    els.modalToggleReaderBtn.addEventListener("click", () => {
      if (!state.modalBook || !state.modalBook.iaId) return;
      const shouldShow = els.modalReaderFrame.hidden;
      setReaderVisible(shouldShow, state.modalBook.iaId, state.modalBook.ebookAccess);
    });
  }
    function formatSafeUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }

  function extractDescription(rawDescription) {
    if (typeof rawDescription === "string") return rawDescription.trim();
    if (rawDescription && typeof rawDescription.value === "string") {
      return rawDescription.value.trim();
    }
    return "";
  }

  async function loadWorkDetailsIntoModal(book) {
    if (state.modalController) {
      state.modalController.abort();
    }

    els.modalDescription.textContent = "";
    els.modalSubjects.replaceChildren();
    els.modalLinks.replaceChildren();

    if (book.iaId) {
      const archiveLink = document.createElement("a");
      archiveLink.className = "modal-link-chip";
      archiveLink.href = `${ARCHIVE_DETAILS_URL}/${encodeURIComponent(book.iaId)}`;
      archiveLink.target = "_blank";
      archiveLink.rel = "noopener noreferrer";
      archiveLink.textContent = "Read on Archive.org";
      els.modalLinks.appendChild(archiveLink);
    }

    if (!book.key.startsWith("/works/")) {
      hideStatus(els.modalStatus);
      els.modalDescription.textContent = "Additional catalog details are unavailable for this item.";
      return;
    }

    const controller = new AbortController();
    state.modalController = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    showStatus(els.modalStatus, {
      type: "loading",
      heading: "Loading details",
      message: "Fetching description and resource links from Open Library…",
    });

    try {
      const response = await fetch(`${OPEN_LIBRARY_BASE_URL}${book.key}.json`, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      hideStatus(els.modalStatus);

      const description = extractDescription(data.description);
      els.modalDescription.textContent = description || "No description provided in Open Library for this work.";

      if (Array.isArray(data.subjects)) {
        const fragment = document.createDocumentFragment();
        for (const subject of data.subjects.slice(0, 6)) {
          const pill = document.createElement("span");
          pill.className = "subject-pill";
          pill.textContent = String(subject);
          fragment.appendChild(pill);
        }
        els.modalSubjects.replaceChildren(fragment);
      }

      if (Array.isArray(data.links)) {
        for (const item of data.links.slice(0, 4)) {
          const safeHref = item && item.url ? formatSafeUrl(item.url) : null;
          if (!safeHref) continue;
          const anchor = document.createElement("a");
          anchor.className = "modal-link-chip";
          anchor.href = safeHref;
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.textContent = item.title ? String(item.title) : "External resource";
          els.modalLinks.appendChild(anchor);
        }
      }
    } catch (error) {
      if (error.name === "AbortError" && !timedOut) {
        return;
      }
      showStatus(els.modalStatus, {
        type: "error",
        heading: "Details unavailable",
        message: "Couldn’t load the full description from Open Library right now.",
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (state.modalController === controller) {
        state.modalController = null;
      }
    }
  }

  function setReaderVisible(visible, iaId, ebookAccess) {
    if (!els.modalReaderWrap || !els.modalReaderFrame) return;
    if (!iaId) {
      els.modalReaderWrap.hidden = true;
      els.modalReaderFrame.src = "about:blank";
      return;
    }

    els.modalReaderWrap.hidden = false;
    if (visible) {
      els.modalReaderFrame.hidden = false;
      els.modalReaderFrame.src = `${ARCHIVE_EMBED_URL}/${encodeURIComponent(iaId)}`;
      els.modalToggleReaderBtn.textContent = "Hide reader";
      els.modalReaderNote.textContent = ebookAccess === "public"
        ? "Public digital edition loaded directly inside StudyShelf via Internet Archive BookReader."
        : "Preview loaded via Internet Archive BookReader. Full borrowing requires a free Open Library / Archive.org account.";
    } else {
      els.modalReaderFrame.hidden = true;
      els.modalReaderFrame.src = "about:blank";
      els.modalToggleReaderBtn.textContent = "Show reader";
    }
  }

  // ===== ZONE 5 — READING PLAN CALCULATOR & .ICS EXPORT =====
  // Owner: Nariman

  function parseLocalDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return null;
    const [year, month, day] = dateString.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  function getDaysUntil(dateString) {
    const target = parseLocalDate(dateString);
    if (!target) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function formatLocalIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function computeAndDisplayPlan(book, totalPages, daysLeft, minutesBudget) {
    if (!els.planResult || !els.planActions) return;
    const savedBook = state.readingList.find((item) => item.key === book.key);
    const pagesRead = savedBook ? Math.min(savedBook.pagesRead || 0, totalPages) : 0;
    const remainingPages = Math.max(0, totalPages - pagesRead);

    if (remainingPages === 0) {
      state.currentPlan = null;
      els.planResult.textContent = `You’ve already finished all ${totalPages} pages of “${book.title}”!`;
      els.planResult.hidden = false;
      els.planActions.hidden = true;
      return;
    }

    const pagesPerDay = Math.ceil(remainingPages / daysLeft);
    const estimatedMinutes = pagesPerDay * MINUTES_PER_PAGE;
    const pageUnit = pagesPerDay === 1 ? "page" : "pages";
    const dayUnit = daysLeft === 1 ? "day" : "days";

    const progressContext = pagesRead > 0
      ? `${remainingPages} of ${totalPages} pages left over ${daysLeft} ${dayUnit}`
      : `${totalPages} pages over ${daysLeft} ${dayUnit}`;

    const paceNote = estimatedMinutes > minutesBudget
      ? `(${progressContext}, ~${estimatedMinutes} min/day — consider raising your ${minutesBudget} min/day target).`
      : `(${progressContext}, ~${estimatedMinutes} min/day — fits your ${minutesBudget} min/day goal).`;

    const summaryText = `Read ${pagesPerDay} ${pageUnit} a day to finish “${book.title}” before your exam. ${paceNote}`;

    state.currentPlan = {
      bookKey: book.key,
      bookTitle: book.title,
      totalPages,
      pagesRead,
      remainingPages,
      pagesPerDay,
      estimatedMinutes,
      daysLeft,
      examDate: els.exam.value,
      summaryText,
    };

    els.planResult.textContent = summaryText;
    els.planResult.hidden = false;
    els.planActions.hidden = false;
  }

  function appendBookOptions(container, books) {
    for (const book of books) {
      const option = document.createElement("option");
      option.value = book.key;
      option.textContent = book.pages ? `${book.title} (${book.pages} pages)` : book.title;
      container.appendChild(option);
    }
  }

  function hidePlanOutput() {
    if (els.planResult) els.planResult.hidden = true;
    if (els.planActions) els.planActions.hidden = true;
    state.currentPlan = null;
  }

  function syncPlanPagesForBook(bookKey) {
    if (!els.planPages || bookKey === state.selectedPlanBookKey) return;
    state.selectedPlanBookKey = bookKey;
    hidePlanOutput();

    const book = findBookByKey(bookKey);
    if (book && book.pages) {
      els.planPages.value = String(book.pages);
      setFieldError(els.planPages, els.planPagesError, "");
    } else {
      els.planPages.value = "";
    }
  }

  function renderPlanBookOptions() {
    if (!els.planBook) return;
    const previousKey = els.planBook.value;
    const savedKeys = new Set(state.readingList.map((b) => b.key));
    const extraSearchBooks = state.searchResults.filter((b) => !savedKeys.has(b.key));

    els.planBook.replaceChildren();

    if (state.readingList.length === 0 && extraSearchBooks.length === 0) {
      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Search or save a book first";
      els.planBook.appendChild(emptyOption);
      state.selectedPlanBookKey = "";
      return;
    }

    if (state.readingList.length > 0 && extraSearchBooks.length > 0) {
      const savedGroup = document.createElement("optgroup");
      savedGroup.label = "My Reading List";
      appendBookOptions(savedGroup, state.readingList);

      const searchGroup = document.createElement("optgroup");
      searchGroup.label = "Recent Search Results";
      appendBookOptions(searchGroup, extraSearchBooks);

      els.planBook.appendChild(savedGroup);
      els.planBook.appendChild(searchGroup);
    } else if (state.readingList.length > 0) {
      appendBookOptions(els.planBook, state.readingList);
    } else {
      appendBookOptions(els.planBook, extraSearchBooks);
    }

    const availableBooks = [...state.readingList, ...extraSearchBooks];
    const hasPrevious = availableBooks.some((b) => b.key === previousKey);
    els.planBook.value = hasPrevious ? previousKey : availableBooks[0].key;
    syncPlanPagesForBook(els.planBook.value);
    setFieldError(els.planBook, els.planBookError, "");
  }

  function recalculatePlanIfActive(updatedBookKey) {
    if (!els.planForm || !state.currentPlan || state.currentPlan.bookKey !== updatedBookKey) return;
    const book = findBookByKey(updatedBookKey);
    const totalPages = Math.ceil(Number(els.planPages.value));
    const daysLeft = getDaysUntil(els.exam.value);
    const minutesBudget = Math.round(Number(els.minutes.value));
    if (!book || !Number.isFinite(totalPages) || totalPages < 1 || !daysLeft || daysLeft < 1) return;
    computeAndDisplayPlan(book, totalPages, daysLeft, minutesBudget);
  }

  function escapeIcsText(text) {
    return String(text)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function formatIcsLocalDateTime(date, hour, minute) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(hour).padStart(2, "0");
    const mm = String(minute).padStart(2, "0");
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function formatIcsUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function buildIcsContent(plan) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const durationMinutes = Math.max(10, Math.min(plan.estimatedMinutes, 240));
    const uid = `studyshelf-${Date.now()}@ped379.local`;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//StudyShelf//PED 379 Reading Plan//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${formatIcsUtcStamp(now)}`,
      `DTSTART:${formatIcsLocalDateTime(start, 19, 0)}`,
      `DURATION:PT${durationMinutes}M`,
      `RRULE:FREQ=DAILY;COUNT=${plan.daysLeft}`,
      `SUMMARY:${escapeIcsText(`Read ${plan.bookTitle} (${plan.pagesPerDay} pages)`)}`,
      `DESCRIPTION:${escapeIcsText(plan.summaryText)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    return `${lines.join("\r\n")}\r\n`;
  }

  function downloadPlanIcs() {
    if (!state.currentPlan) return;
    const icsData = buildIcsContent(state.currentPlan);
    const blob = new Blob([icsData], { type: "text/calendar;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "studyshelf-reading-plan.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  }

  async function copyPlanSchedule() {
    if (!state.currentPlan || !els.copyPlanBtn) return;
    const text = `${state.currentPlan.summaryText} Exam date: ${state.currentPlan.examDate}.`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.className = "sr-only";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }

    const originalText = els.copyPlanBtn.textContent;
    els.copyPlanBtn.textContent = "Copied!";
    window.setTimeout(() => {
      els.copyPlanBtn.textContent = originalText;
    }, 1800);
  }

  function setupPlanForm() {
    if (!els.planForm) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    els.exam.min = formatLocalIsoDate(tomorrow);

    const planRules = [
      {
        input: els.planBook,
        errorEl: els.planBookError,
        validate: (val) => (!val || !findBookByKey(val) ? "Please select a book." : ""),
      },
      {
        input: els.planPages,
        errorEl: els.planPagesError,
        validate: (val) => {
          const pages = Number(val);
          return !val.trim() || !Number.isFinite(pages) || pages < 1
            ? "Enter the number of pages (at least 1)."
            : "";
        },
      },
      {
        input: els.exam,
        errorEl: els.examError,
        validate: (val) => {
          if (!val) return "Please choose your exam date.";
          const days = getDaysUntil(val);
          if (days === null || days < 1) return "Exam date must be after today.";
          return "";
        },
      },
      {
        input: els.minutes,
        errorEl: els.minutesError,
        validate: (val) => {
          const mins = Number(val);
          return !val.trim() || !Number.isFinite(mins) || mins < 5 || mins > 300
            ? "Enter between 5 and 300 minutes per day."
            : "";
        },
      },
    ];

    bindLiveErrorClear(planRules);

    els.planBook.addEventListener("change", () => {
      syncPlanPagesForBook(els.planBook.value);
    });

    els.planForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hidePlanOutput();
      if (!validateFields(planRules)) return;

      const book = findBookByKey(els.planBook.value);
      const totalPages = Math.ceil(Number(els.planPages.value));
      const daysLeft = getDaysUntil(els.exam.value);
      const minutesBudget = Math.round(Number(els.minutes.value));

      const savedBook = state.readingList.find((item) => item.key === book.key);
      if (savedBook && !savedBook.pages) {
        savedBook.pages = totalPages;
        savedBook.pagesRead = Math.min(savedBook.pagesRead || 0, totalPages);
        if (savedBook.pagesRead >= totalPages) {
          savedBook.status = "read";
        }
        saveToStorage(STORAGE_KEYS.readingList, state.readingList);
        renderReadingList();
        renderPlanBookOptions();
      }

      computeAndDisplayPlan(book, totalPages, daysLeft, minutesBudget);
    });

    els.copyPlanBtn.addEventListener("click", copyPlanSchedule);
    els.downloadIcsBtn.addEventListener("click", downloadPlanIcs);
  }

  // ===== ZONE 6 — RECOMMEND FORM & CLASSMATE RECOMMENDATIONS =====
  // Owner: Nariman

  function toggleHelpfulRecommendation(recId) {
    const target = state.recommendations.find((item) => item.id === recId);
    if (!target) return;
    target.helpfulByUser = !target.helpfulByUser;
    target.helpfulCount = Math.max(0, target.helpfulCount + (target.helpfulByUser ? 1 : -1));
    saveToStorage(STORAGE_KEYS.recommendations, state.recommendations);
    renderRecommendations();
  }

  function renderRecommendations() {
    if (!els.recommendationsList) return;
    const courseFilter = els.recCourseFilter ? els.recCourseFilter.value : "";
    const filtered = state.recommendations.filter((rec) => !courseFilter || rec.course === courseFilter);

    if (filtered.length === 0) {
      const emptyNote = document.createElement("p");
      emptyNote.className = "empty-note";
      emptyNote.textContent = "No recommendations for this course yet. Be the first to add one above!";
      els.recommendationsList.replaceChildren(emptyNote);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const rec of filtered) {
      const card = document.createElement("article");
      card.className = "rec-card";

      const top = document.createElement("div");
      top.className = "rec-card-top";

      const titleEl = document.createElement("h3");
      titleEl.textContent = rec.title;
      top.appendChild(titleEl);
      top.appendChild(createBadge(rec.course));
      card.appendChild(top);

      const reasonEl = document.createElement("p");
      reasonEl.className = "rec-card-reason";
      reasonEl.textContent = rec.reason;
      card.appendChild(reasonEl);

      const metaEl = document.createElement("p");
      metaEl.className = "rec-card-meta";
      metaEl.textContent = `Recommended by ${rec.name}`;
      card.appendChild(metaEl);

      const footer = document.createElement("div");
      footer.className = "rec-card-footer";

      const helpfulBtn = document.createElement("button");
      helpfulBtn.type = "button";
      helpfulBtn.className = rec.helpfulByUser ? "btn-secondary is-saved" : "btn-secondary";
      helpfulBtn.setAttribute("aria-pressed", String(rec.helpfulByUser));
      helpfulBtn.textContent = `Helpful (${rec.helpfulCount})`;
      helpfulBtn.addEventListener("click", () => toggleHelpfulRecommendation(rec.id));
      footer.appendChild(helpfulBtn);

      const findBtn = document.createElement("a");
      findBtn.className = "btn-secondary inline-action";
      findBtn.href = `index.html?q=${encodeURIComponent(rec.title)}`;
      findBtn.textContent = "Find book";
      footer.appendChild(findBtn);

      card.appendChild(footer);
      fragment.appendChild(card);
    }

    els.recommendationsList.replaceChildren(fragment);
  }

  function setupRecommendForm() {
    if (!els.recommendForm) return;
    const prefillTitle = new URLSearchParams(window.location.search).get("book");
    if (prefillTitle && prefillTitle.trim()) {
      els.title.value = prefillTitle.trim();
      els.name.focus();
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const recommendRules = [
      {
        input: els.name,
        errorEl: els.nameError,
        validate: (val) => (val.trim().length < 2 ? "Please enter your full name." : ""),
      },
      {
        input: els.email,
        errorEl: els.emailError,
        validate: (val) => (!emailPattern.test(val.trim())
          ? "Enter a valid email, like name@example.com"
          : ""),
      },
      {
        input: els.title,
        errorEl: els.titleError,
        validate: (val) => (!val.trim() ? "Please enter a book title." : ""),
      },
      {
        input: els.course,
        errorEl: els.courseError,
        validate: (val) => (!val ? "Please choose a course." : ""),
      },
      {
        input: els.reason,
        errorEl: els.reasonError,
        validate: (val) => {
          const len = val.trim().length;
          return len < 20 ? `Please write at least 20 characters (${len}/20).` : "";
        },
      },
    ];

    bindLiveErrorClear(recommendRules);

    els.recommendForm.addEventListener("submit", (event) => {
      event.preventDefault();
      els.formSuccess.hidden = true;
      if (!validateFields(recommendRules)) return;

      const submission = {
        id: `rec-${Date.now()}`,
        name: els.name.value.trim(),
        email: els.email.value.trim(),
        title: els.title.value.trim(),
        course: els.course.value,
        reason: els.reason.value.trim(),
        helpfulCount: 1,
        helpfulByUser: true,
        submittedAt: new Date().toISOString(),
      };

      state.recommendations.unshift(submission);
      saveToStorage(STORAGE_KEYS.recommendations, state.recommendations);
      renderRecommendations();

      els.recommendForm.reset();
      for (const { input, errorEl } of recommendRules) {
        setFieldError(input, errorEl, "");
      }

      els.formSuccess.textContent =
        `Thank you! Your recommendation for “${submission.title}” (${submission.course}) was received.`;
      els.formSuccess.hidden = false;
    });

    if (els.recCourseFilter) {
      els.recCourseFilter.addEventListener("change", renderRecommendations);
    }
  }


  function init() {
    // Omar: search wiring
    // Takhmina: nav counter, modal and list wiring

    if (els.searchForm) {
      setupSearchControls();
      const queryParam = new URLSearchParams(window.location.search).get("q");
      const initialQuery = queryParam && queryParam.trim() ? queryParam.trim() : "javascript";
      els.q.value = initialQuery;
      syncActiveTopicChip(initialQuery);
      searchBooks({
        query: initialQuery,
        subject: els.subject.value,
        language: els.language.value,
      });
    }
    
    setupModalControls();
    updateNavListCount();
    if (els.readingList) {
      renderReadingList();
      setupReadingListControls();
    }
    // Nariman: plan and recommend wiring
    if (els.recommendForm || els.recommendationsList) {
      renderRecommendations();
      setupRecommendForm();
    }
    if (els.planForm) {
      renderPlanBookOptions();
      setupPlanForm();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
