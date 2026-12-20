# Viva Atlas · MLP study library

Open `index.html` in a modern browser, or serve a clean checkout locally with
`python3 -m http.server 4173 --bind 127.0.0.1`. No account, build or package
installation is required.

- Browse 755 study cards in 15 chapters. Filter by level or type, search by
  text, and use the arrow keys to move between questions. The variants sort
  uses grouped question wordings, not the number of independent reports.
- Open `term-viva.html` for 90 additional practice prompts, including 27 coding
  exercises. Some topics overlap the main library. These are practice aids,
  not official exam requirements.
- Press `/` to search, `M` to toggle mastery in the main reader and Escape to
  close a question. Bookmarks and progress stay in the current browser.
  Export and import cover main library progress and bookmarks only. Term
  progress is stored separately. Changing browser, file path or origin may
  make saved progress unavailable.

Code examples are displayed as text. The website does not execute Python.
Formulas use the bundled [MathJax 3.2.1](../vendor/mathjax/LICENSE) TeX/SVG
component under the Apache License 2.0.

Keep the published card IDs stable for existing links and progress. Edit
`library.js` and `practice.js` only with material suitable for public study.
Keep source reports, identifiers, personal files and progress exports outside
the repository.
