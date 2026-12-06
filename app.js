/*
  Student Names: Shukirbek Omar, Takhmina, Nariman
  Student IDs: 240116039, 240116063, 240116016
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

(() => {
  'use strict';

  // ===== ZONE 0: SHARED CONFIG, DOM REFERENCES & STATE =====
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

  // ===== ZONE 2: SEARCH, BOOK CARDS & OPEN LIBRARY SEARCH API =====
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
  // ===== ZONE 4: BOOK DETAILS MODAL, WORKS API & IN-PORTAL READER =====
  // ===== ZONE 5: READING PLAN CALCULATOR & .ICS EXPORT =====
  // ===== ZONE 6: RECOMMEND FORM & CLASSMATE RECOMMENDATIONS =====

  function init() {
    // Omar: search wiring
    // Takhmina: nav counter, modal and list wiring
    // Nariman: plan and recommend wiring
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
