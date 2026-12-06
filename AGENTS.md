# AGENTS.md — StudyShelf AI Development Instructions

This file defines the technical rules, architecture guidelines, and quality standards for AI assistants used while developing **StudyShelf — Study Resource Hub** (`PED 379 — Web Programming`, Midterm 2 Project).

## 1. Project Context

- **Application:** StudyShelf — Study Resource Hub
- **Goal:** Translate the Canva design (`StudyShelf2 — Study Resource Hub Design`) into a responsive, accessible client-side web application using Open Library REST APIs, `localStorage` persistence, and client-side form validation.
- **Directory Structure:**
  - `index.html` — Search & Discover page + in-portal BookReader `<dialog>`
  - `my-list.html` — Reading List (with progress tracking & filters) + Reading Plan calculator
  - `recommend.html` — Recommendation form + Classmate Recommendations board
  - `about.html` — About StudyShelf, API reference, and project overview
  - `styles.css` — External CSS3 styles and responsive breakpoints
  - `app.js` — Shared Vanilla ES6+ JavaScript logic across all 4 pages
  - `assets/images/` — Local SVG/image assets (`favicon.svg`)
  - `README.md` — Project overview, API notes, team roles, and AI disclosure statement
  - `AGENTS.md` — Instructions for AI coding assistants

## 2. Mandatory Technical Constraints

1. **No External Frameworks or Libraries:**
   - Use only standard **HTML5**, **CSS3**, and **Vanilla ES6+ JavaScript**.
   - Do **not** add Bootstrap, Tailwind, jQuery, React, or external JS/CSS libraries.
2. **External Styling & Clean HTML:**
   - Keep all styling inside `styles.css`. Do not use inline `style="..."` attributes in HTML or `.style` mutations in JS.
   - Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<dialog>`, `<footer>`).
   - Add descriptive `alt` attributes to every meaningful image.
3. **Accessible Forms & Event Handling:**
   - Connect every `<input>`, `<select>`, and `<textarea>` (including dynamically generated controls) to an explicit `<label>` using matching `for` and `id` attributes.
   - Use `addEventListener` in `app.js`; never use inline HTML event attributes (`onclick`, `onsubmit`, `onchange`, etc.).
   - Intercept form submissions with `event.preventDefault()`, display inline field errors, and show clear success states.
4. **Security & Privacy:**
   - Never commit API keys, tokens, or secrets. Open Library APIs are public and require no credentials.
   - Never inject untrusted API or user strings with `innerHTML`; build DOM nodes with `document.createElement()` and `.textContent`.
   - Validate external URLs before assigning `href` links (`http:` / `https:` only).

## 3. REST API & Async State Rules

- Use `fetch()`, `async/await`, JSON parsing, and `try/catch` for all network requests (`Open Library Search API` and `Open Library Works API`).
- Always use an `AbortController` timeout and abort superseded requests when the user triggers a new search or closes the details modal.
- Explicitly render all four UI states:
  - **Loading:** visible spinner and status message
  - **Success:** dynamic book cards, availability badges, count, and sorting/pagination
  - **Empty:** clear message when zero results match
  - **Error:** friendly error message and retry action

## 4. Visual & Responsive Design Alignment

- Preserve the Canva design tokens defined in `:root` (`--ink`, `--muted`, `--primary`, `--highlight`, `--bg`, `--card`, `--line`, `--field-border`, `--error`, `--success-bg`, `--success-text`).
- Preserve typography (`Space Grotesk` for headings/logo, `Inter` for body/UI controls).
- Support both desktop (`1280px`) and mobile (`<= 800px` and `<= 420px`) layouts using Flexbox and CSS Grid without horizontal overflow.

## 5. Required File Header Comment

Every source file (`index.html`, `my-list.html`, `recommend.html`, `about.html`, `styles.css`, `app.js`) must start with the course header comment:

```text
Student Names: [Full names]
Student IDs: [Student IDs]
Course: PED 379 — Web Programming
Section: [Section number]
Assignment: Midterm 2 Project
```

## 6. Code Quality & Defense Readiness

- Keep functions small, single-purpose, and readable with shallow nesting.
- Wrap `localStorage` and `navigator.clipboard` access in `try/catch` so private/restricted browser modes degrade gracefully.
- After every edit, verify in a browser that:
  - There are zero console or syntax errors.
  - Search, sort, `Show more`, modal reader, reading list progress/filters, reading plan `.ics` export, and recommendation validation all work end-to-end.
  - All group members understand and can explain every file in the repository.
