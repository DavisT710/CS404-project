---
version: 1
slug: "portfolio-index-html"
primary_target: "portfolio/index.html"
related_targets: ["portfolio/style.css","portfolio/app.js","portfolio/content.js"]
---

# Portfolio: Tanner Davis

Scope: `portfolio/` (index.html, style.css, content.js, app.js). A separate surface from the sorting visualizer; PRODUCT.md describes the visualizer, not this page. Visitor mode: Experience.

Audience: internship recruiters and the engineers they forward to, skimming many portfolios on a laptop during the workday, arriving from a resume or LinkedIn link.
Job: understand who Tanner is, what they have studied and built, and reach them or their resume within seconds.
Proof/content: the CS 404 sorting visualizer is the one real project on hand; everything else is sample content in `content.js`, flagged `sample: true` and rendered with a visible SAMPLE tag until replaced.
Constraints: plain HTML/CSS/JS, no build step; contact email stays a placeholder (user's choice); no invented claims.

## Direction contract

THESIS: Tanner's portfolio typeset as a chapter of an algorithms textbook. It refuses the dev-portfolio default (dark hero, gradient name, skill badges, card grid) for figures, captions, procedures and data structures a CS reader recognizes on sight.

OWN-WORLD: White textbook page, black ink, one gray shade for "being compared", one spot blue for "the key". Boxed array cells with italic index rulers; CLRS-style pseudocode (bold keywords, italic variables, SMALL-CAPS procedure names, gray line numbers); booktabs tables; linked-list nodes with drawn pointer arrows and a NIL box. STIX Two Text for prose, Archivo for figure lettering and headings. Hover = gray shade, current/active = spot blue, everywhere.

STORY: The visitor watches their name get sorted into place, reads the caption that says who they are, then follows the pseudocode as a table of contents into education, experience, projects, resume, contact.

FIRST VIEWPORT: Running head (Chapter 1 · Tanner Davis, contents links). Below it, TANNER DAVIS as eleven boxed letter cells at display scale with indices 0–10, sorted live by insertion sort; caption "Figure 1.1" naming them and the internship they want; under it, the READ-PORTFOLIO pseudocode whose lines link to each section, with Resume and Email as boxed-cell actions in the margin.

FORM: Algorithms-textbook figure, position 1 on the ordered list (IMPECCABLE'S PICK, chosen by the user over the roll). seed:9ab9e6e319d1f8f8. Signature interaction: the insertion-sort name figure with replay; running head tracks the current section. Motion grammar: cells slide on swaps with exponential ease-out; nothing else animates on entry.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
