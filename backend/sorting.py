"""
Bubble sort, quick sort, and merge sort.

Each algorithm sorts a copy of the input and records every operation it
performs (comparisons, swaps, writes) so the front end can replay them.
The algorithms themselves are written plainly; the `rec.*` lines are the
only additions, and they never change what the algorithm does.

Use it from the command line:

    python3 sorting.py 5 3 8 1 9 2
    python3 sorting.py            # prompts for numbers
"""

from __future__ import annotations

import math
import re
import sys

# Bubble sort records about n^2 steps, so cap the input to keep the
# replay watchable (200 numbers in reverse order is ~40,000 steps).
MAX_NUMBERS = 200


class Recorder:
    """Collects the steps one algorithm takes, plus running totals.

    Each step is a small list. Operations (they take one tick to replay):
        ["compare", i, j]   looked at arr[i] and arr[j]
        ["swap", i, j]      exchanged arr[i] and arr[j]
        ["write", i, v]     stored value v into arr[i]
    Markers (they only change highlighting, and take no time):
        ["range", lo, hi]   now working inside arr[lo..hi]
        ["pivot", i]        arr[i] is the current quick sort pivot
        ["sorted", i]       arr[i] is in its final position
    """

    def __init__(self) -> None:
        self.steps: list[list] = []
        self.comparisons = 0
        self.swaps = 0
        self.writes = 0
        self.operations = 0  # one per comparison, swap, or write

    # operations
    def compare(self, i: int, j: int) -> None:
        self.comparisons += 1
        self.operations += 1
        self.steps.append(["compare", i, j])

    def swap(self, i: int, j: int) -> None:
        self.swaps += 1
        self.writes += 2  # a swap writes two array slots
        self.operations += 1
        self.steps.append(["swap", i, j])

    def write(self, i: int, value: float) -> None:
        self.writes += 1
        self.operations += 1
        self.steps.append(["write", i, value])

    # markers
    def range(self, lo: int, hi: int) -> None:
        self.steps.append(["range", lo, hi])

    def pivot(self, i: int) -> None:
        self.steps.append(["pivot", i])

    def mark_sorted(self, i: int) -> None:
        self.steps.append(["sorted", i])

    def result(self, name: str, arr: list) -> dict:
        return {
            "name": name,
            "sorted": arr,
            "steps": self.steps,
            "comparisons": self.comparisons,
            "swaps": self.swaps,
            "writes": self.writes,
            "operations": self.operations,  # one replay tick each
        }


# Bubble sort: O(n^2) comparisons, O(1) extra space, stable.

def bubble_sort(numbers: list) -> dict:
    arr = list(numbers)
    rec = Recorder()
    n = len(arr)

    # After each pass, the largest remaining value has bubbled up to arr[end].
    for end in range(n - 1, 0, -1):
        rec.range(0, end)
        swapped = False
        for i in range(end):
            rec.compare(i, i + 1)
            if arr[i] > arr[i + 1]:
                arr[i], arr[i + 1] = arr[i + 1], arr[i]
                rec.swap(i, i + 1)
                swapped = True
        rec.mark_sorted(end)

        # A pass with no swaps means everything left is already in order.
        if not swapped:
            for i in range(end):
                rec.mark_sorted(i)
            break
    else:
        if n > 0:
            rec.mark_sorted(0)

    return rec.result("Bubble sort", arr)


# Quick sort: O(n log n) average, O(n^2) worst case, in place, not stable.
# Lomuto partition scheme with the last element as the pivot.

def quick_sort(numbers: list) -> dict:
    arr = list(numbers)
    rec = Recorder()

    def partition(lo: int, hi: int) -> int:
        """Place arr[hi] (the pivot) in its final spot and return that index.
        Everything left of it ends up smaller, everything right of it >= it."""
        rec.range(lo, hi)
        rec.pivot(hi)
        pivot = arr[hi]
        i = lo  # next slot for a value smaller than the pivot
        for j in range(lo, hi):
            rec.compare(j, hi)
            if arr[j] < pivot:
                if i != j:
                    arr[i], arr[j] = arr[j], arr[i]
                    rec.swap(i, j)
                i += 1
        if i != hi:
            arr[i], arr[hi] = arr[hi], arr[i]
            rec.swap(i, hi)
        rec.mark_sorted(i)
        return i

    def sort(lo: int, hi: int) -> None:
        if lo < hi:
            p = partition(lo, hi)
            sort(lo, p - 1)
            sort(p + 1, hi)
        elif lo == hi:
            rec.mark_sorted(lo)  # a one-element range is already sorted

    sort(0, len(arr) - 1)
    return rec.result("Quick sort", arr)


# Merge sort: O(n log n) always, O(n) extra space, stable. Top-down.

def merge_sort(numbers: list) -> dict:
    arr = list(numbers)
    rec = Recorder()
    n = len(arr)

    def merge(lo: int, mid: int, hi: int) -> None:
        """Merge the sorted runs arr[lo..mid] and arr[mid+1..hi]."""
        rec.range(lo, hi)
        left = arr[lo:mid + 1]
        right = arr[mid + 1:hi + 1]
        final_merge = lo == 0 and hi == n - 1  # every write here is final
        i = j = 0
        k = lo

        while i < len(left) and j < len(right):
            rec.compare(lo + i, mid + 1 + j)
            if left[i] <= right[j]:  # <= keeps equal values in order (stable)
                arr[k] = left[i]
                i += 1
            else:
                arr[k] = right[j]
                j += 1
            rec.write(k, arr[k])
            if final_merge:
                rec.mark_sorted(k)
            k += 1

        # One run is used up; copy whatever is left of the other.
        while i < len(left):
            arr[k] = left[i]
            rec.write(k, arr[k])
            if final_merge:
                rec.mark_sorted(k)
            i += 1
            k += 1
        while j < len(right):
            arr[k] = right[j]
            rec.write(k, arr[k])
            if final_merge:
                rec.mark_sorted(k)
            j += 1
            k += 1

    def sort(lo: int, hi: int) -> None:
        if lo < hi:
            mid = (lo + hi) // 2
            sort(lo, mid)
            sort(mid + 1, hi)
            merge(lo, mid, hi)

    sort(0, n - 1)
    if n == 1:
        rec.mark_sorted(0)
    return rec.result("Merge sort", arr)


ALGORITHMS = {
    "bubble": bubble_sort,
    "quick": quick_sort,
    "merge": merge_sort,
}


def sort_all(numbers: list) -> dict:
    """Run every algorithm on the same input and check each one's answer."""
    expected = sorted(numbers)
    results = {}
    for key, algorithm in ALGORITHMS.items():
        result = algorithm(numbers)
        if result["sorted"] != expected:
            raise AssertionError(f"{result['name']} produced the wrong order")
        results[key] = result
    return results


def parse_numbers(raw) -> list:
    """Turn user input into a list of numbers, or raise ValueError.

    Accepts a string like "5, 3 8;1" or a list like [5, "3", 8.5].
    Whole numbers come back as ints so 5.0 displays as 5.
    """
    if raw is None:
        raise ValueError("Enter some numbers to sort.")
    if isinstance(raw, str):
        tokens = [t for t in re.split(r"[\s,;]+", raw.strip()) if t]
    elif isinstance(raw, list):
        tokens = raw
    else:
        raise ValueError("Numbers must be a list or a comma-separated string.")

    if not tokens:
        raise ValueError("Enter some numbers to sort.")
    if len(tokens) > MAX_NUMBERS:
        raise ValueError(
            f"That's {len(tokens)} numbers. The limit is {MAX_NUMBERS} so bubble sort finishes in a reasonable time."
        )

    numbers = []
    for token in tokens:
        if isinstance(token, bool):
            raise ValueError(f"{token!r} isn't a number.")
        try:
            value = float(token)
        except (TypeError, ValueError):
            raise ValueError(f"\"{token}\" isn't a number.") from None
        if not math.isfinite(value):
            raise ValueError(f"\"{token}\" isn't a finite number.")
        numbers.append(int(value) if value.is_integer() and abs(value) < 2**53 else value)
    return numbers


def main() -> None:
    raw = " ".join(sys.argv[1:]) or input("Numbers to sort (separated by spaces or commas): ")
    try:
        numbers = parse_numbers(raw)
    except ValueError as err:
        sys.exit(f"Error: {err}")

    results = sort_all(numbers)
    print(f"\nInput:  {numbers}")
    print(f"Sorted: {results['merge']['sorted']}\n")
    print(f"{'Algorithm':<13}{'Comparisons':>13}{'Swaps':>9}{'Writes':>9}{'Operations':>13}")
    for r in results.values():
        swaps = r["swaps"] if r["name"] != "Merge sort" else "-"
        print(f"{r['name']:<13}{r['comparisons']:>13}{swaps:>9}{r['writes']:>9}{r['operations']:>13}")
    fastest = min(results.values(), key=lambda r: r["operations"])
    print(f"\nFewest operations: {fastest['name']}")


if __name__ == "__main__":
    main()
