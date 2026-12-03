# StudyShelf — Study Resource Hub

**Course:** PED 379 — Web Programming  
**Assignment:** Midterm 2 Project  
**Canva Design Reference:** [StudyShelf2 — Study Resource Hub Design](https://canva.link/7dvz2f9qcdyai5u)  
**Live Application Link:** `[Add GitHub Pages / deployed URL before submission]`  
**GitHub Repository:** `[Add public GitHub repository URL before submission]`

## 1. Project Concept

**StudyShelf** is a responsive student-oriented study resource hub that helps university students discover course textbooks and references, read or preview available editions directly inside the portal, organize a personal reading list with page progress tracking, plan daily reading schedules before exams, and share peer book recommendations by course.

## 2. Group Members & Individual Roles

| Student Name | Student ID | Section | Individual Role & Contributions |
|---|---|---|---|
|  Omar | `[ID 1]` | `[Section]` | Canva UI design, `index.html`, `about.html`, `favicon.svg`, base `styles.css` layout/tokens, Open Library Search API, topic chips, sorting, pagination |
| Takhmina | `[ID 2]` | `[Section]` | `my-list.html`, `<dialog>` BookReader modal & Works API integration, `localStorage` reading list & page progress, Reading Plan calculator & `.ics`/clipboard export |
| Nariman | `[ID 3]` | `[Section]` | `recommend.html`, shared client-side validation engine, Classmate Recommendations feed & course filtering, cross-page URL state, `README.md` & QA |

## 3. Directory Structure

```text
webka 2 mid/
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
