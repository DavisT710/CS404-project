"use strict";

// Fills the page from content.js, runs Figure 1.1 (insertion sort on the
// letters of the name), and keeps the running head in sync with the scroll.
// Content goes in with textContent only, so nothing in content.js is parsed as HTML.

const DATA = window.PORTFOLIO;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- tiny DOM helpers ---------- */

function el(tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function icon(name, cls) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  if (cls) svg.setAttribute("class", cls);
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
}

function arrowhead() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "arrowhead");
  svg.setAttribute("viewBox", "0 0 16 14");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M0 0h16L8 14z");
  path.setAttribute("fill", "currentColor");
  svg.append(path);
  return svg;
}

function sampleTag(show) {
  return show ? el("span", { class: "sample", title: "Placeholder: replace it in content.js", text: "Sample" }) : null;
}

// "Sorting-Visualizer" + "A" -> SORTING-VISUALIZER(A) in small caps with an italic argument
function procName(proc, arg) {
  return [el("span", { class: "sc", text: proc }), "(", el("i", { text: arg }), ")"];
}

/* ---------- shared fields ---------- */

function fillFields() {
  document.querySelectorAll('[data-field="name"]').forEach((n) => (n.textContent = DATA.name));
  document.querySelectorAll('[data-field="tagline"]').forEach((n) => {
    const t = DATA.tagline;
    n.textContent = t.charAt(0).toLowerCase() + t.slice(1);
  });
  const place = document.querySelector('[data-field="location"]');
  if (place && DATA.contact.location) place.append(DATA.contact.location.text, sampleTag(DATA.contact.location.sample));
  document.getElementById("year").textContent = new Date().getFullYear();

  const email = DATA.contact.email.text;
  document.querySelectorAll('[data-action="email"]').forEach((a) => (a.href = "mailto:" + email));
  document.querySelectorAll('[data-action="resume"]').forEach((a) => {
    if (DATA.resume.file) {
      a.href = DATA.resume.file;
      a.setAttribute("download", "");
    }
  });
}

/* ---------- 1.1 Education ---------- */

function renderEducation() {
  const body = document.getElementById("education-body");

  for (const ed of DATA.education) {
    body.append(
      el("div", { class: "edu with-note" },
        el("div", { class: "main" },
          el("h3", { class: "item-title" }, ed.school, sampleTag(ed.sample)),
          el("p", { class: "item-sub", text: ed.degree }),
          ed.summary ? el("p", { class: "prose", text: ed.summary }) : null,
        ),
        el("div", { class: "margin-note" },
          el("p", { class: "lining", text: ed.dates }),
          ed.place ? el("p", { text: ed.place }) : null,
          ed.gpa ? el("p", { class: "lining", text: ed.gpa }) : null,
        ),
      ),
    );
  }

  const courses = DATA.coursework;
  if (courses && courses.items.length) {
    const n = courses.items.length;
    body.append(
      el("figure", { class: "course-fig" },
        el("ul", { class: "course-array", "aria-label": "Relevant coursework" },
          courses.items.map((c, i) => el("li", null, c, el("span", { class: "idx", "aria-hidden": "true", text: i }))),
        ),
        el("figcaption", { class: "caption" },
          el("b", { class: "fig-label", text: "Figure 1.2" }),
          "Relevant coursework as an array ", el("i", { text: "C" }), `[0 . . ${n - 1}]. `,
          el("i", { text: "C" }), "[0] is the course behind the sorting visualizer in Section 1.3.",
          sampleTag(courses.sample),
        ),
      ),
    );
  }
}

/* ---------- 1.2 Experience: a linked list ---------- */

function renderExperience() {
  const body = document.getElementById("experience-body");
  const jobs = DATA.experience;

  const head = el("div", { class: "list-head", "aria-hidden": "true" },
    el("span", { class: "ptr-label" }, el("i", { text: "L" }), ".", el("i", { text: "head" })),
    el("span", { class: "ptr" }, arrowhead()),
  );

  const list = el("ol", { class: "node-list" },
    jobs.map((job, i) =>
      el("li", { class: "node" + (i === jobs.length - 1 ? " is-last" : "") },
        el("div", { class: "node-key" },
          el("span", { text: job.start }),
          el("span", { class: "to", text: "to " + job.end }),
        ),
        el("div", { class: "node-data" },
          el("h3", { class: "item-title" }, job.role, sampleTag(job.sample)),
          el("p", { class: "item-sub", text: [job.org, job.place].filter(Boolean).join(", ") }),
          job.bullets && job.bullets.length ? el("ul", null, job.bullets.map((b) => el("li", { text: b }))) : null,
        ),
        el("div", { class: "node-next", "aria-hidden": "true" }, i < jobs.length - 1 ? arrowhead() : null),
      ),
    ),
  );

  body.append(
    el("figure", { class: "list-fig" },
      head,
      list,
      el("figcaption", { class: "caption" },
        el("b", { class: "fig-label", text: "Figure 1.3" }),
        "Experience as a singly linked list, newest first. ",
        el("i", { text: "L" }), ".", el("i", { text: "head" }),
        " points to the most recent role, and the last node’s ", el("i", { text: "next" }),
        " field is ", el("span", { class: "sc", text: "Nil" }), ".",
      ),
    ),
  );
}

/* ---------- 1.3 Projects: procedures ---------- */

function projectLinks(links) {
  const live = (links || []).filter((l) => l.href);
  if (!live.length) return null;
  return el("p", { class: "proj-links" },
    live.map((l) => el("a", { href: l.href, target: "_blank", rel: "noopener" }, l.label, icon("i-out"))),
  );
}

function renderProject(p, figNumber) {
  const text = [
    el("h3", { class: "proc-title" }, procName(p.proc, p.arg), sampleTag(p.sample)),
    el("p", { class: "prose", text: p.description }),
    p.detail ? el("p", { class: "proj-detail", text: p.detail }) : null,
    el("ul", { class: "tech", "aria-label": "Built with" }, p.tech.map((t) => el("li", { text: t }))),
    projectLinks(p.links),
  ];

  if (!p.image) {
    return el("article", { class: "proj" }, text, el("p", { class: "margin-note lining", text: p.meta }));
  }

  return el("article", { class: "proj proj-featured" },
    el("div", { class: "with-note" },
      el("div", { class: "main" }, text),
      el("div", { class: "margin-note" }, el("p", { class: "lining", text: p.meta })),
    ),
    el("figure", { class: "shot" },
      el("div", { class: "shot-frame" },
        el("img", { src: p.image.src, alt: p.image.alt, width: "2560", height: "1920", loading: "lazy", decoding: "async" }),
      ),
      el("figcaption", { class: "caption" },
        el("b", { class: "fig-label", text: "Figure " + figNumber }),
        p.image.caption,
      ),
    ),
  );
}

function renderProjects() {
  const body = document.getElementById("projects-body");
  const [first, ...rest] = DATA.projects;
  if (first) body.append(renderProject(first, "1.4"));
  if (rest.length) {
    body.append(el("div", { class: "proj-pair" }, rest.map((p) => renderProject(p))));
  }
}

/* ---------- 1.4 Resume ---------- */

function renderResume(available = Boolean(DATA.resume.file)) {
  const body = document.getElementById("resume-body");
  body.textContent = "";
  const r = { ...DATA.resume, file: available ? DATA.resume.file : "" };

  body.append(
    el("div", { class: "with-note" },
      el("div", { class: "main" },
        el("p", { class: "prose", style: "margin-top:0" },
          r.file
            ? "The one-page version of everything in this chapter, as a PDF."
            : "My resume is available on request: email me and I’ll send it.",
          sampleTag(r.sample),
        ),
        r.file
          ? el("div", { class: "resume-actions" },
              el("a", { class: "cell-btn is-key", href: r.file, download: true }, icon("i-download"), el("span", { text: "Download resume (PDF)" })),
            )
          : null,
      ),
      el("div", { class: "margin-note" }, r.updated ? el("p", { class: "lining", text: "Updated " + r.updated }) : null),
    ),
  );

  const skills = DATA.skills;
  if (skills && skills.rows.length) {
    body.append(
      el("figure", { class: "table-fig" },
        el("figcaption", { class: "caption" },
          el("b", { class: "fig-label", text: "Table 1.1" }), "Skills, by area.", sampleTag(skills.sample),
        ),
        el("table", { class: "booktabs" },
          el("thead", null, el("tr", null, el("th", { scope: "col", text: "Area" }), el("th", { scope: "col", text: "Skills" }))),
          el("tbody", null,
            skills.rows.map((row) => el("tr", null, el("th", { scope: "row", text: row.area }), el("td", { text: row.items.join(", ") }))),
          ),
        ),
      ),
    );
  }
}

/* ---------- 1.5 Contact ---------- */

function renderContact() {
  const body = document.getElementById("contact-body");
  const c = DATA.contact;
  const email = c.email.text;

  const copyLabel = el("span", { text: "Copy" });
  const copyIcon = icon("i-copy");
  const copyBtn = el("button", { class: "copy-btn", type: "button", "aria-label": "Copy email address" }, copyIcon, copyLabel);
  let resetTimer;
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      copyLabel.textContent = "Copied";
      copyIcon.querySelector("use").setAttribute("href", "#i-check");
      copyBtn.classList.add("is-done");
    } catch {
      copyLabel.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "Selected: press ⌘C" : "Selected: press Ctrl+C";
      const range = document.createRange();
      range.selectNodeContents(body.querySelector(".email-big"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyLabel.textContent = "Copy";
      copyIcon.querySelector("use").setAttribute("href", "#i-copy");
      copyBtn.classList.remove("is-done");
    }, 2200);
  });

  const rows = [];
  for (const link of c.links) {
    if (!link.href) continue;
    rows.push(
      el("dt", { text: link.label }),
      el("dd", null, el("a", { href: link.href, target: "_blank", rel: "noopener", text: link.text }), sampleTag(link.sample)),
    );
  }
  if (c.location) {
    rows.push(el("dt", { text: "Based in" }), el("dd", null, c.location.text, sampleTag(c.location.sample)));
  }

  body.append(
    el("p", { class: "return-line" }, el("b", { text: "return" }), " ", procName("Contact", "T")),
    el("p", { class: "prose" }, "Email is the fastest way to reach me."),
    el("div", { class: "email-row" },
      el("a", { class: "email-big", href: "mailto:" + email, text: email }),
      copyBtn,
      sampleTag(c.email.sample),
    ),
    rows.length ? el("dl", { class: "contact-list" }, rows) : null,
  );
}

/* ---------- Figure 1.1: insertion sort on the name ---------- */

const NameSort = (() => {
  const array = document.getElementById("name-array");
  const replay = document.getElementById("replay");
  // Scrambled starting order, by each letter's final index. Ten swaps to sort.
  const START = [2, 0, 4, 1, 3, 9, 5, 6, 10, 7, 8];

  let letters = [];   // { ch, target, tile }
  let slots = [];     // tile index currently in each cell
  let cells = [];
  let runToken = 0;

  function build() {
    const name = DATA.name.trim();
    const words = name.split(/\s+/);
    const chars = words.join("");
    letters = [...chars].map((ch, i) => ({ ch: ch.toUpperCase(), target: i }));

    array.textContent = "";
    cells = [];
    let index = 0;
    for (const word of words) {
      const run = el("div", { class: "run" });
      for (let k = 0; k < word.length; k++) {
        const cell = el("div", { class: "cell" }, el("span", { class: "idx", text: index }));
        cells.push(cell);
        run.append(cell);
        index++;
      }
      array.append(run);
    }

    for (const letter of letters) {
      letter.tile = el("span", { class: "tile", text: letter.ch });
      array.append(letter.tile);
    }

    // Use the scrambled order when it fits this name, otherwise reverse pairs.
    const n = letters.length;
    const start = START.length === n ? START : [...Array(n).keys()].map((i) => (i % 2 ? i - 1 : Math.min(i + 1, n - 1)));
    slots = reduceMotion.matches ? [...Array(n).keys()] : start.slice();
    place(false);
  }

  function cellOrigin(i) {
    const c = cells[i];
    const bw = parseFloat(getComputedStyle(c).borderTopWidth) || 3;
    // cells are position: relative inside .array, so their offsets are already relative to it
    return { x: c.offsetLeft + bw, y: c.offsetTop + bw };
  }

  function place(animate, lifted = -1) {
    const lift = cells[0] ? cells[0].offsetHeight * 0.6 : 0;
    slots.forEach((tileIndex, cellIndex) => {
      const tile = letters[tileIndex].tile;
      const { x, y } = cellOrigin(cellIndex);
      if (!animate) tile.style.transition = "none";
      tile.style.transform = `translate(${x}px, ${y - (tileIndex === lifted ? lift : 0)}px)`;
      if (!animate) {
        tile.offsetWidth; // apply without a transition
        tile.style.transition = "";
      }
    });
  }

  // Insertion sort, written with adjacent swaps so every move is one step.
  function steps(order) {
    const a = order.slice();
    const out = [];
    for (let i = 1; i < a.length; i++) {
      let p = i;
      if (a[p - 1] <= a[p]) {
        out.push({ op: "check", a: p - 1, b: p });
        continue;
      }
      out.push({ op: "lift", key: a[p] });
      while (p > 0 && a[p - 1] > a[p]) {
        out.push({ op: "swap", a: p - 1, b: p, other: a[p - 1] });
        [a[p - 1], a[p]] = [a[p], a[p - 1]];
        p--;
      }
      if (p > 0) out.push({ op: "check", a: p - 1, b: p });
      out.push({ op: "drop", key: a[p] });
    }
    return out;
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function run() {
    const token = ++runToken;
    replay.disabled = true;
    letters.forEach((l) => l.tile.classList.remove("is-key", "is-cmp"));
    const plan = steps(slots);
    let lifted = -1;
    const fast = reduceMotion.matches;

    for (const step of plan) {
      if (token !== runToken) return;
      if (step.op === "lift") {
        lifted = step.key;
        letters[lifted].tile.classList.add("is-key");
        place(true, fast ? -1 : lifted);
        await wait(fast ? 260 : 300);
      } else if (step.op === "swap") {
        const other = letters[step.other].tile;
        other.classList.add("is-cmp");
        await wait(fast ? 160 : 110);
        [slots[step.a], slots[step.b]] = [slots[step.b], slots[step.a]];
        place(true, fast ? -1 : lifted);
        await wait(fast ? 220 : 240);
        other.classList.remove("is-cmp");
      } else if (step.op === "check") {
        const t = letters[slots[step.a]].tile;
        t.classList.add("is-cmp");
        await wait(fast ? 200 : 150);
        t.classList.remove("is-cmp");
      } else if (step.op === "drop") {
        lifted = -1;
        place(true, -1);
        await wait(fast ? 120 : 260);
        letters[step.key].tile.classList.remove("is-key");
      }
    }
    if (token === runToken) replay.disabled = false;
  }

  function scramble() {
    const n = letters.length;
    const start = START.length === n ? START : [...Array(n).keys()].reverse();
    slots = start.slice();
    letters.forEach((l) => l.tile.classList.remove("is-key", "is-cmp"));
    place(!reduceMotion.matches);
  }

  function init() {
    build();
    new ResizeObserver(() => place(false)).observe(array);
    replay.addEventListener("click", async () => {
      replay.disabled = true;
      scramble();
      await wait(reduceMotion.matches ? 200 : 520);
      run();
    });

    if (reduceMotion.matches) {
      replay.disabled = false;
    } else {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        place(false);
        setTimeout(run, 650);
      });
    }
  }

  return { init };
})();

/* ---------- running head: current section + mobile contents ---------- */

function initRunningHead() {
  const links = [...document.querySelectorAll(".toc-list a")];
  const current = document.querySelector(".toc-current");
  const toggle = document.querySelector(".toc-toggle");
  const list = document.getElementById("toc-list");
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));

  function setCurrent(id) {
    let label = "Contents";
    for (const a of links) {
      const on = id && a.getAttribute("href") === "#" + id;
      if (on) {
        a.setAttribute("aria-current", "true");
        label = a.textContent.replace(/\s+/g, " ").trim();
      } else {
        a.removeAttribute("aria-current");
      }
    }
    current.textContent = label;
  }

  function update() {
    const line = window.innerHeight * 0.35;
    let active = null;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= line) active = s.id;
    }
    // at the very bottom, the last section is current even if it is short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      active = sections[sections.length - 1].id;
    }
    setCurrent(active);
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", update);
  update();

  function close() {
    list.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", () => {
    const open = !list.classList.contains("is-open");
    list.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) links[0].focus();
  });
  links.forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && list.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (list.classList.contains("is-open") && !e.target.closest(".toc")) close();
  });
}

// If the resume PDF hasn't been added yet, say "on request" instead of linking to a missing file.
// (Only checkable over http; opened straight from disk, the link is left as is.)
async function checkResume() {
  if (!DATA.resume.file || !location.protocol.startsWith("http")) return;
  try {
    const res = await fetch(DATA.resume.file, { method: "HEAD", cache: "no-store" });
    if (res.ok) return;
  } catch {
    return;
  }
  renderResume(false);
  document.querySelectorAll('[data-action="resume"]').forEach((a) => {
    a.href = "#resume";
    a.removeAttribute("download");
  });
}

/* ---------- go ---------- */

fillFields();
renderEducation();
renderExperience();
renderProjects();
renderResume();
renderContact();
NameSort.init();
initRunningHead();
checkResume();
