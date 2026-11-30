# Sorting visualizer

Bubble sort, quick sort, and merge sort running on the same numbers at the same time.
The Python back end does the sorting and records every step; the browser replays the
steps for all three algorithms in lockstep, one operation (comparison, swap, or write)
per tick each, so whichever finishes first did the least work.

No installs needed: the back end uses only Python's standard library.

## Run it

```bash
python3 backend/server.py
```

Then open http://localhost:8000. Use `--port 9000` if 8000 is taken.

## Use the back end on its own

```bash
python3 backend/sorting.py 5 3 8 1 9 2
```

Prints the sorted list and each algorithm's comparisons, swaps, writes, and total operations.
Run it with no arguments and it asks for numbers.

## Files

| File | What it does |
|---|---|
| `backend/sorting.py` | The three algorithms, the step recorder, input parsing, and the command-line mode |
| `backend/server.py` | Serves the front end and the `POST /api/sort` endpoint |
| `frontend/index.html` | Page structure |
| `frontend/style.css` | Layout and light/dark colors |
| `frontend/app.js` | Calls the API and replays the recorded steps on canvas |

## API

`POST /api/sort` with `{"numbers": [5, 3, 8]}` or `{"numbers": "5, 3, 8"}` returns:

```json
{
  "input": [5, 3, 8],
  "results": {
    "bubble": {"name": "Bubble sort", "sorted": [3, 5, 8], "steps": [...], "comparisons": 3, "swaps": 1, "writes": 2, "operations": 4},
    "quick":  {...},
    "merge":  {...}
  }
}
```

Each step is `["compare", i, j]`, `["swap", i, j]`, `["write", i, value]`, or a marker that only
changes highlighting: `["range", lo, hi]`, `["pivot", i]`, `["sorted", i]`.
Up to 200 numbers; bad input gets a 400 with an `error` message.

## Controls

Space plays and pauses, the arrow keys step one operation back or forward, and R goes back to the start.
Drag the timeline to jump to any operation.
