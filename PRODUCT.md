# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain HTML/CSS/JS front end with no build step, served by a Python back end that uses only the standard library (`http.server`), so it runs with nothing but `python3`. Chosen by the user.

## Users

A CS404 student studying sorting algorithms on their own machine. They want to type in numbers of their choosing and watch bubble sort, quick sort, and merge sort work on that exact input at the same time, to build intuition for how each one moves data and why their costs differ.

## Product Purpose

A side-by-side sorting visualizer. The Python back end does the real sorting and records every comparison, swap, and write; the browser replays those recorded steps for all three algorithms in lockstep. Success means the student can see, on their own input, which algorithm finishes first and why, and can step through slowly enough to follow each operation.

## Operating Context

Personal study, at a laptop, alongside course notes. Sessions are short and repeated: try an input, watch, tweak the input (sorted, reversed, duplicates, small, large), watch again.

## Capabilities and Constraints

- Three algorithms: bubble sort, quick sort (Lomuto partition, last element as pivot), merge sort (top-down).
- User-supplied numbers (integers or decimals, negatives allowed); random, sorted, reversed, and few-unique presets.
- All three run in lockstep: one recorded operation per algorithm per tick, so the visual race reflects operation counts.
- Per-algorithm counts: comparisons, array writes, total steps.
- The back end also works from the command line without the browser.
- Input size is capped so bubble sort's step list stays watchable.

## Evidence on Hand

None beyond the algorithms themselves. No benchmarks or timing claims; the comparison is by counted operations.

## Product Principles

1. Same input, same clock: every algorithm gets the identical array and the identical number of operations per tick.
2. The back end is the source of truth; the front end only replays what Python recorded.
3. Readable code over clever code: this is coursework someone needs to understand.
4. Slow enough to learn from, fast enough to finish: speed control and single-stepping matter as much as playback.
