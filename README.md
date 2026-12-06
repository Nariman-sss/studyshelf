# StudyShelf — Study Resource Hub

**Course:** PED 379 — Web Programming  
**Assignment:** Midterm 2 Project  
**Canva Design Reference:** [StudyShelf — Final design (desktop)](https://www.canva.com/d/9Hj3L4Xybkyhgyh)  
**Live Application Link:** https://nariman-sss.github.io/studyshelf/  
**GitHub Repository:** https://github.com/Nariman-sss/studyshelf

## 1. Project Concept

**StudyShelf** is a responsive student-oriented study resource hub that helps university students discover course textbooks and references, read or preview available editions directly inside the portal, organize a personal reading list with page progress tracking, plan daily reading schedules before exams, and share peer book recommendations by course.

## 2. Group Members & Individual Roles

| Student Name | Student ID | Section | Individual Role & Contributions |
|---|---|---|---|
| Shukirbek Omar | 240116039 | 04-P | Canva UI design, `index.html`, `about.html`, `favicon.svg`, base `styles.css` layout/tokens, Open Library Search API, search validation, topic chips, sorting, pagination |
| Kudaibergen Takhmina | 240116063 | 04-P | `my-list.html` reading list, `<dialog>` details modal & Works API, Internet Archive BookReader, `localStorage` helpers, Save button, reading list filters & page progress, README features & API sections |
| Nariman Gazizuly | 240116016 | 04-P | `recommend.html`, shared client-side validation engine, Classmate Recommendations board & course filter, Reading Plan form & calculator, `.ics` export & copy schedule, `AGENTS.md` & AI disclosure, release & QA |

### Individual contributions (`git shortlog -sn --no-merges`)

| Member | Commits |
|---|---|
| Shukirbek Omar | 21 |
| Kudaibergen Takhmina | 16 |
| Nariman Gazizuly | 15 (including the initial repository commit) |

## 3. Directory Structure

```text
studyshelf/
├── index.html          # Search & Discover page + in-portal BookReader <dialog>
├── my-list.html        # My Reading List (filters + page progress) & Reading Plan calculator
├── recommend.html      # Resource recommendation form & Classmate Recommendations feed
├── about.html          # About StudyShelf, Open Library APIs, and team info
├── styles.css          # External CSS3 tokens, responsive Flexbox/Grid, and modal styles
├── app.js              # Shared Vanilla ES6+ client logic, REST APIs, and validation
├── README.md           # Documentation, API reference, team roles, and AI disclosure
├── AGENTS.md           # Instructions and constraints for AI coding assistants
└── assets/
    └── images/
        └── favicon.svg # Custom StudyShelf SVG emblem/favicon
```

## 4. Features Summary

- **Book Search & Filters (`#search-form`):** Search books via Open Library by topic/title, subject (`programming`, `mathematics`, `science`, `history`, `education`), and language (`eng`, `rus`, `kaz`), plus one-click **Quick Topics** chips.
- **Loading, Empty, Success & Error States (`#status`):** Live feedback with a spinner while loading, a helpful message on empty results, and a retry button if the API fails. Requests time out after 10 seconds via `AbortController`.
- **Client-Side Sorting & Incremental Display (`#sort-results`, `#show-more-btn`):** Sort fetched books by relevance, portal readability, publication year (newest or oldest), or title. Four books are shown first, and **Show more** reveals four more each click.
- **In-Portal Book Reader & Details Modal (`<dialog id="book-modal">`):**
  - Shows book availability (`Free in portal`, `Preview / Borrow`, or `Catalog entry`), description, up to 6 subject tags, and up to 4 external resource links from the Open Library Works API.
  - Embeds the **Internet Archive BookReader** (`https://archive.org/embed/<iaId>`) inside the modal whenever an Internet Archive identifier (`ia`) is available, with direct links to Archive.org and Open Library.
  - Only `http:` and `https:` links are rendered.
  - **Recommend this book** opens `recommend.html?book=<title>` so the recommendation form is pre-filled with the selected book.
- **My Reading List with Progress & Filters (`#my-list`):**
  - Filter tabs (`All`, `Reading`, `Read`) with live counters.
  - Save/remove books and toggle `Reading` / `Read` status, persisted in `localStorage`.
  - Track pages read with a numeric input, a `+20 pp` quick button, and a semantic `<progress>` bar.
- **Dynamic Reading Plan & `.ics` Calendar Export (`#plan-form`):**
  - Auto-fills `number_of_pages_median` from Open Library when available and deducts `pagesRead` from total pages.
  - Recalculates the daily reading target whenever page progress changes on the active book.
  - Lets students copy the schedule or download a **`studyshelf-reading-plan.ics`** calendar file.
- **Recommend a Resource & Classmate Feed (`#recommend-form`, `#recommendations-list`):**
  - Client-side validation (`event.preventDefault()`, required checks, email format, minimum 30-character reason) with inline error messages and `aria-describedby` / `aria-invalid`.
  - Persists recommendations in `localStorage`, shows a **Classmate Recommendations** board filterable by course, supports **Helpful** upvotes, and includes a **Find book** button.

## 5. REST APIs Used (No Secrets / No API Keys Required)

1. **Open Library Search API**  
   `GET https://openlibrary.org/search.json?q=...&limit=12&fields=key,title,author_name,first_publish_year,cover_i,number_of_pages_median,ia,ebook_access,public_scan_b,has_fulltext`
2. **Open Library Works API**  
   `GET https://openlibrary.org/works/<work_id>.json` — retrieves the description, subjects, and external links for the details modal.
3. **Open Library Covers API**  
   `https://covers.openlibrary.org/b/id/<cover_i>-L.jpg?default=false` — displays covers with a fallback to styled placeholder covers.
4. **Internet Archive BookReader Embed**  
   `https://archive.org/embed/<ia_id>` — renders public-domain books inside the modal and gives previews for borrowable titles (full borrowing needs a free Open Library / Internet Archive sign-in).

## 6. Setup & Running on This or Other Devices

No build tools, package managers, or API keys are required.

### Option A: Localhost on this computer
1. Open a terminal inside the project directory and run:
   ```bash
   python3 -m http.server 8000
   ```
2. Open `http://localhost:8000` in your browser.

### Option B: Test on other devices (phone, tablet, teammate laptop on the same Wi-Fi)
1. Start the server bound to all network interfaces:
   ```bash
   python3 -m http.server 8000 --bind 0.0.0.0
   ```
2. Find your Mac's Wi-Fi IP address (`ipconfig getifaddr en0`).
3. On the other device (connected to the same Wi-Fi), open `http://<YOUR_MAC_IP>:8000`.

### Option C: Public link on any device (GitHub Pages)
Push the repository to GitHub and enable **Settings → Pages → Deploy from a branch (`main` / `/root`)** to get a public `https://<username>.github.io/<repo>/` URL.

## 7. Moodle & GitHub Submission Checklist

- [ ] Replace teammate names, student IDs, section number, GitHub URL, and live URL in `index.html`, `styles.css`, `app.js`, and `README.md`.
- [ ] Verify every team member has meaningful, incremental commits in the public GitHub repository.
- [ ] Run end-to-end manual tests in desktop and mobile views in a live browser.
- [ ] Export a `.zip` archive of the exact same GitHub repository state for Moodle upload.

## 8. AI Assistance Disclosure Statement

In accordance with **PED 379 Academic Integrity & Responsible AI Use**, the team discloses the following assistance provided by an AI coding assistant during development:

- **Planning & Requirements Review:** Checked project structure against the PED 379 Midterm 2 specification (`index.html`, `styles.css`, `app.js`, `README.md`, `AGENTS.md`, `assets/images/`) and mapped sections from the team's Canva design (`StudyShelf2 — Study Resource Hub Design`).
- **Design Translation & Multi-Page Architecture:** Split the application into 4 connected pages (`index.html`, `my-list.html`, `recommend.html`, `about.html`) with shared navigation and refined `styles.css` to support search chips, portal-only reader filter, sort toolbar, filter tabs, reading progress controls, classmate recommendations cards, and an accessible `<dialog>` book reader modal while preserving the Canva color palette and typography tokens using pure HTML5 and external CSS3.
- **JavaScript Implementation (`app.js`):** Generated and structured Vanilla ES6+ code for Open Library Search/Works API fetching with `AbortController` timeouts and loading/empty/error states, Internet Archive BookReader `<iframe>` embedding, `localStorage` persistence for reading lists/progress/recommendations, dynamic reading-plan recalculation, RFC 5545 `.ics` calendar export, and custom client-side form validation.
- **Documentation:** Drafted `AGENTS.md` and `README.md` templates (including API documentation and this disclosure section).
- **Student Ownership & Verification:** All team members reviewed the generated HTML, CSS, and JavaScript, tested the interface features, filled in team/course metadata, and prepared for individual oral technical defense of all code sections.
