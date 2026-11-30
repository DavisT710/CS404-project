"use strict";

// The Python back end does the sorting and returns every step it took.
// This file only replays those steps: all three lanes advance one
// operation (a comparison, swap, or write) per tick, in lockstep.

const ALGORITHMS = [
  {
    key: "bubble",
    name: "Bubble sort",
    how: "Swaps out-of-order neighbors, pass after pass, until nothing moves.",
    bigO: "O(n²) · stable"
  },
  {
    key: "quick",
    name: "Quick sort",
    how: "Partitions around a pivot (the last element), then sorts each side.",
    bigO: "O(n log n) avg · O(n²) worst"
  },
  {
    key: "merge",
    name: "Merge sort",
    how: "Sorts each half, then merges the two sorted halves together.",
    bigO: "O(n log n) · stable"
  },
];

const MAX_RATE = 4000; // operations per second at the top of the speed slider
const TARGET_SECONDS = 15; // default speed: the slowest lane finishes in about this long

const $ = (selector) => document.querySelector(selector);
const fmtCount = (n) => n.toLocaleString("en-US");
const fmtValue = (v) => (Number.isInteger(v) ? String(v) : String(+v.toFixed(2)));
const ordinal = (n) => n + (["th", "st", "nd", "rd"][n] || "th");

const ui = {
  form: $("#sort-form"),
  numbers: $("#numbers"),
  sortBtn: $("#sort-btn"),
  error: $("#numbers-error"),
  maxN: $("#max-n"),
  count: $("#count"),
  presetBtns: document.querySelectorAll("[data-preset]"),
  playBtn: $("#play-btn"),
  stepBtn: $("#step-btn"),
  backBtn: $("#back-btn"),
  resetBtn: $("#reset-btn"),
  speed: $("#speed"),
  speedOut: $("#speed-out"),
  scrubber: $("#scrubber"),
  tickOut: $("#tick-out"),
  lanes: $("#lanes"),
  laneTemplate: $("#lane-template"),
  resultText: $("#result-text"),
  resultHeading: document.querySelector(".result h2"),
};

const state = {
  lanes: [],
  tick: 0, // operations performed by each lane so far
  maxOps: 0, // operations the slowest lane needs
  playing: false,
  rate: 20,
  speedTouched: false,
  lastFrame: 0,
  carry: 0,
  maxNumbers: 200,
  loaded: false,
};

let colors = readColors();

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const get = (name) => css.getPropertyValue(name).trim();
  return {
    bar: get("--bar"),
    compare: get("--compare"),
    swap: get("--swap"),
    pivot: get("--pivot"),
    sorted: get("--sorted"),
    line: get("--line-strong"),
    label: get("--ink-2"),
    dim: parseFloat(get("--dim-opacity")) || 0.3,
  };
}

/* One algorithm's replay: its array, highlights, counters, and canvas. */
class Lane {
  constructor(algo) {
    this.algo = algo;
    const el = ui.laneTemplate.content.firstElementChild.cloneNode(true);
    this.el = el;
    el.querySelector(".lane-name").textContent = algo.name;
    el.querySelector(".lane-how").textContent = algo.how;
    el.querySelector(".lane-big-o").textContent = algo.bigO;
    this.nameEl = el.querySelector(".lane-name");
    this.statusEl = el.querySelector(".lane-status");
    this.compEl = el.querySelector('[data-stat="comparisons"]');
    this.writesEl = el.querySelector('[data-stat="writes"]');
    this.trackEl = el.querySelector(".track");
    this.canvas = el.querySelector("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.input = [];
    this.steps = [];
    this.total = 0;
    this.place = 0;
    this.reset();

    new ResizeObserver(() => this.resize()).observe(this.canvas);
  }

  load(input, result) {
    this.input = input;
    this.steps = result.steps;
    this.total = result.operations;
    this.nameEl.textContent = result.name;
    const lo = Math.min(0, ...input);
    const hi = Math.max(0, ...input);
    this.domain = [lo, hi === lo ? lo + 1 : hi];
    this.canvas.setAttribute("aria-label", `${result.name}: bar chart of ${input.length} values`);
    this.reset();
  }

  reset() {
    this.values = this.input.slice();
    this.sorted = new Uint8Array(this.values.length);
    this.pivot = -1;
    this.lo = 0;
    this.hi = this.values.length - 1;
    this.active = null;
    this.ptr = 0;
    this.ops = 0;
    this.comparisons = 0;
    this.writes = 0;
    this.applyMarkers();
  }

  get done() {
    return this.ptr >= this.steps.length;
  }

  // Markers (range, pivot, sorted) change highlighting and take no time,
  // so apply all of them up to the next real operation.
  applyMarkers() {
    while (this.ptr < this.steps.length) {
      const [type, a, b] = this.steps[this.ptr];
      if (type === "range") {
        this.lo = a;
        this.hi = b;
      } else if (type === "pivot") {
        this.pivot = a;
      } else if (type === "sorted") {
        this.sorted[a] = 1;
        if (a === this.pivot) this.pivot = -1;
      } else {
        break;
      }
      this.ptr++;
    }
    if (this.done) {
      this.active = null;
      this.pivot = -1;
      this.lo = 0;
      this.hi = this.values.length - 1;
    }
  }

  stepOnce() {
    if (this.done) return;
    const [type, a, b] = this.steps[this.ptr++];
    if (type === "compare") {
      this.comparisons++;
    } else if (type === "swap") {
      [this.values[a], this.values[b]] = [this.values[b], this.values[a]];
      this.writes += 2;
      // the pivot highlight follows the pivot value
      if (this.pivot === a) this.pivot = b;
      else if (this.pivot === b) this.pivot = a;
    } else if (type === "write") {
      this.values[a] = b;
      this.writes++;
    }
    this.active = { type, a, b };
    this.ops++;
    this.applyMarkers();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.draw();
  }

  draw() {
    const { ctx, canvas, values } = this;
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const n = values.length;
    if (!n) return;

    const slot = W / n;
    const gap = slot >= 8 ? Math.min(6, slot * 0.2) : slot >= 3 ? 1 : 0;
    const barW = Math.max(0.5, slot - gap);
    const showLabels = slot >= 22;
    const markerH = 3;
    const [dLo, dHi] = this.domain;
    // leave room for labels above positive bars and below negative ones
    const top = showLabels && dHi > 0 ? 18 : 4;
    const bottom = H - markerH - 6 - (showLabels && dLo < 0 ? 16 : 0);
    const yOf = (v) => top + ((dHi - v) / (dHi - dLo)) * (bottom - top);
    const zeroY = yOf(0);
    const radius = barW >= 8 ? 2 : 0;
    const act = this.active;
    const actColor = act ? (act.type === "compare" ? colors.compare : colors.swap) : null;
    const isActive = (i) => act && (i === act.a || (act.type !== "write" && i === act.b));

    if (showLabels) {
      ctx.font = `500 11px ${getComputedStyle(document.body).fontFamily}`;
      ctx.textAlign = "center";
    }

    for (let i = 0; i < n; i++) {
      const v = values[i];
      const x = i * slot + gap / 2;
      let color = colors.bar;
      // The pivot keeps its color while being compared (the tick below still shows it).
      if (i === this.pivot && act?.type !== "swap") color = colors.pivot;
      else if (isActive(i)) color = actColor;
      else if (this.sorted[i]) color = colors.sorted;

      const outside = i < this.lo || i > this.hi;
      ctx.globalAlpha = outside && !this.sorted[i] && !isActive(i) ? colors.dim : 1;
      ctx.fillStyle = color;

      const y = yOf(v);
      const h = Math.max(Math.abs(zeroY - y), 1.5);
      const rectY = v >= 0 ? zeroY - h : zeroY;
      ctx.beginPath();
      if (radius && ctx.roundRect) {
        const r = v >= 0 ? [radius, radius, 0, 0] : [0, 0, radius, radius];
        ctx.roundRect(x, rectY, barW, h, r);
      } else {
        ctx.rect(x, rectY, barW, h);
      }
      ctx.fill();

      if (showLabels) {
        const text = fmtValue(v);
        if (ctx.measureText(text).width <= slot - 2) {
          ctx.fillStyle = isActive(i) ? actColor : colors.label;
          ctx.textBaseline = v >= 0 ? "bottom" : "top";
          ctx.fillText(text, x + barW / 2, v >= 0 ? rectY - 3 : rectY + h + 3);
        }
      }
    }
    ctx.globalAlpha = 1;

    // A tick under each active bar, so thin bars stay easy to follow.
    if (act) {
      ctx.fillStyle = actColor;
      for (const i of act.type === "write" ? [act.a] : [act.a, act.b]) {
        const w = Math.max(barW, 4);
        ctx.fillRect(i * slot + slot / 2 - w / 2, H - markerH, w, markerH);
      }
    }

    if (dLo < 0) {
      ctx.fillStyle = colors.line;
      ctx.fillRect(0, Math.round(zeroY), W, 1);
    }
  }

  updateText() {
    this.compEl.textContent = fmtCount(this.comparisons);
    this.writesEl.textContent = fmtCount(this.writes);
    this.trackEl.style.setProperty("--done", this.total ? this.ops / this.total : 1);

    let stateName = "ready";
    let text = `${fmtCount(this.total)} ops to do`;
    if (this.done) {
      const tied = state.lanes.filter((l) => l.total === this.total).length > 1;
      stateName = "done";
      text = `${tied ? "Tied" : "Finished"} ${ordinal(this.place)} · ${fmtCount(this.total)} ops`;
    } else if (this.ops > 0) {
      stateName = "running";
      text = `${fmtCount(this.ops)} of ${fmtCount(this.total)} ops`;
    }
    if (this.statusEl.textContent !== text) this.statusEl.textContent = text;
    this.statusEl.dataset.state = stateName;
    this.el.classList.toggle("is-done", this.done);
  }
}

/* Playback */

function render() {
  for (const lane of state.lanes) {
    lane.draw();
    lane.updateText();
  }
  ui.scrubber.value = state.tick;
  setRangeFill(ui.scrubber);
  ui.tickOut.textContent = `Operation ${fmtCount(state.tick)} of ${fmtCount(state.maxOps)}`;
  const atEnd = state.tick >= state.maxOps;
  ui.stepBtn.disabled = !state.loaded || atEnd;
  ui.backBtn.disabled = !state.loaded || state.tick === 0;
  ui.resetBtn.disabled = !state.loaded || state.tick === 0;
  ui.playBtn.disabled = !state.loaded;
}

function advance(count) {
  const n = Math.min(count, state.maxOps - state.tick);
  for (const lane of state.lanes) {
    for (let k = 0; k < n; k++) lane.stepOnce();
  }
  state.tick += n;
}

// Jump to any tick by replaying from the start (fast: no drawing in between).
function seek(tick) {
  const target = Math.max(0, Math.min(tick, state.maxOps));
  for (const lane of state.lanes) lane.reset();
  state.tick = 0;
  advance(target);
  render();
}

function frame(now) {
  if (!state.playing) return;
  const dt = Math.min(now - state.lastFrame, 100) / 1000;
  state.lastFrame = now;
  state.carry += dt * state.rate;
  const n = Math.floor(state.carry);
  state.carry -= n;
  if (n > 0) advance(n);
  render();
  if (state.tick >= state.maxOps) {
    setPlaying(false);
    return;
  }
  requestAnimationFrame(frame);
}

function setPlaying(playing) {
  if (playing && !state.loaded) return;
  if (playing && state.tick >= state.maxOps) seek(0); // replay from the start
  state.playing = playing;
  ui.playBtn.querySelector("use").setAttribute("href", playing ? "#i-pause" : "#i-play");
  ui.playBtn.querySelector("span").textContent = playing ? "Pause" : "Play";
  ui.playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  if (playing) {
    state.carry = 1; // first operation happens right away
    state.lastFrame = performance.now();
    requestAnimationFrame(frame);
  }
}

/* Speed slider: logarithmic, 1 to MAX_RATE operations per second */

function sliderToRate(v) {
  return Math.max(1, Math.round(10 ** ((v / 1000) * Math.log10(MAX_RATE))));
}

function rateToSlider(rate) {
  return Math.round((Math.log10(rate) / Math.log10(MAX_RATE)) * 1000);
}

function setRate(rate) {
  state.rate = rate;
  ui.speed.value = rateToSlider(rate);
  ui.speedOut.textContent = `${fmtCount(rate)} ops/s`;
  setRangeFill(ui.speed);
}

function setRangeFill(input) {
  const min = +input.min;
  const max = +input.max;
  const pct = max > min ? ((input.value - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--pct", `${pct}%`);
}

/* Talking to the back end */

async function requestSort(text) {
  if (location.protocol === "file:") {
    throw new Error("Open this page through the Python server: run  python3 backend/server.py  and visit http://localhost:8000");
  }
  let response;
  try {
    response = await fetch("/api/sort", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numbers: text }),
    });
  } catch {
    throw new Error("Can't reach the Python server. Start it with  python3 backend/server.py  and reload this page.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `The server answered with an error (${response.status}).`);
  return data;
}

async function sortNumbers(text, busyButton = ui.sortBtn) {
  setPlaying(false);
  showError("");
  busyButton.setAttribute("aria-busy", "true");
  ui.sortBtn.disabled = true;
  try {
    const data = await requestSort(text);
    loadResults(data);
  } catch (err) {
    showError(err.message);
  } finally {
    busyButton.removeAttribute("aria-busy");
    ui.sortBtn.disabled = false;
  }
}

function loadResults({ input, results }) {
  for (const lane of state.lanes) lane.load(input, results[lane.algo.key]);

  state.maxOps = Math.max(...state.lanes.map((l) => l.total));
  for (const lane of state.lanes) {
    lane.place = 1 + state.lanes.filter((other) => other.total < lane.total).length;
    lane.trackEl.style.setProperty("--len", state.maxOps ? lane.total / state.maxOps : 0);
  }
  ui.scrubber.max = state.maxOps;
  state.loaded = true;

  if (!state.speedTouched) {
    setRate(Math.min(MAX_RATE, Math.max(4, Math.round(state.maxOps / TARGET_SECONDS))));
  }

  const sorted = results.merge.sorted;
  ui.resultHeading.textContent = `Sorted by the Python back end · ${sorted.length} ${sorted.length === 1 ? "number" : "numbers"}`;
  ui.resultText.textContent = sorted.map(fmtValue).join(", ");
  ui.resultText.classList.remove("is-empty");

  seek(0);
}

function showError(message) {
  ui.error.textContent = message;
  ui.error.hidden = !message;
  ui.numbers.setAttribute("aria-invalid", message ? "true" : "false");
}

/* Presets */

function randomInt(lo, hi) {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function generate(kind, count) {
  let values = Array.from({ length: count }, () => randomInt(1, 99));
  if (kind === "nearly") {
    values.sort((a, b) => a - b);
    const swaps = Math.max(1, Math.round(count * 0.06));
    for (let s = 0; s < swaps; s++) {
      const i = randomInt(0, count - 2);
      const j = Math.min(count - 1, i + randomInt(1, 3));
      [values[i], values[j]] = [values[j], values[i]];
    }
  } else if (kind === "reversed") {
    values.sort((a, b) => b - a);
  } else if (kind === "few") {
    const pool = new Set();
    while (pool.size < Math.min(4, count)) pool.add(randomInt(1, 99));
    const choices = [...pool];
    values = values.map(() => choices[randomInt(0, choices.length - 1)]);
  }
  return values;
}

function readCount() {
  const n = Math.round(+ui.count.value);
  const clamped = Number.isFinite(n) ? Math.min(state.maxNumbers, Math.max(2, n)) : 30;
  ui.count.value = clamped;
  return clamped;
}

/* Wiring */

function init() {
  for (const algo of ALGORITHMS) {
    const lane = new Lane(algo);
    state.lanes.push(lane);
    ui.lanes.append(lane.el);
  }

  ui.form.addEventListener("submit", (e) => {
    e.preventDefault();
    sortNumbers(ui.numbers.value);
  });

  for (const btn of ui.presetBtns) {
    btn.addEventListener("click", () => {
      const values = generate(btn.dataset.preset, readCount());
      ui.numbers.value = values.join(" ");
      sortNumbers(ui.numbers.value, btn);
    });
  }

  ui.playBtn.addEventListener("click", () => setPlaying(!state.playing));
  ui.stepBtn.addEventListener("click", () => {
    setPlaying(false);
    advance(1);
    render();
  });
  ui.backBtn.addEventListener("click", () => {
    setPlaying(false);
    seek(state.tick - 1);
  });
  ui.resetBtn.addEventListener("click", () => {
    setPlaying(false);
    seek(0);
  });

  ui.speed.addEventListener("input", () => {
    state.speedTouched = true;
    setRate(sliderToRate(+ui.speed.value));
  });

  ui.scrubber.addEventListener("input", () => {
    setPlaying(false);
    seek(+ui.scrubber.value);
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("input, textarea, select, button")) return;
    if (e.key === " ") {
      e.preventDefault();
      setPlaying(!state.playing);
    } else if (e.key === "ArrowRight" && state.loaded) {
      e.preventDefault();
      ui.stepBtn.click();
    } else if (e.key === "ArrowLeft" && state.loaded) {
      e.preventDefault();
      ui.backBtn.click();
    } else if (e.key === "r" || e.key === "R") {
      ui.resetBtn.click();
    }
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    colors = readColors();
    render();
  });

  setRate(state.rate);
  render();

  fetch("/api/info")
    .then((r) => r.json())
    .then((info) => {
      state.maxNumbers = info.max_numbers;
      ui.maxN.textContent = info.max_numbers;
      ui.count.max = info.max_numbers;
    })
    .catch(() => {});

  sortNumbers(ui.numbers.value);
}

init();
