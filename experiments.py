"""Repeatable experiments for the documentation (run from the project folder)."""
import random
import sys

sys.path.insert(0, "backend")
from sorting import sort_all

rng = random.Random(404)  # fixed seed: the same "random" lists every run

print("Experiment 1: list size (random numbers from 1 to 999)")
for n in [10, 25, 50, 100, 150, 200]:
    data = [rng.randint(1, 999) for _ in range(n)]
    ops = {k: r["operations"] for k, r in sort_all(data).items()}
    print(n, ops)

print("Experiment 2: starting order (50 numbers)")
n = 50
random_list = [rng.randint(1, 99) for _ in range(n)]
nearly = sorted(random_list)
for _ in range(3):  # swap 3 nearby pairs
    i = rng.randint(0, n - 2)
    j = min(n - 1, i + rng.randint(1, 3))
    nearly[i], nearly[j] = nearly[j], nearly[i]
reversed_list = list(range(n, 0, -1))
few_unique = [rng.choice([12, 37, 64, 88]) for _ in range(n)]
for name, data in [("Random", random_list), ("Nearly sorted", nearly),
                   ("Reversed", reversed_list), ("Few unique", few_unique)]:
    res = sort_all(data)
    print(name, {k: (r["operations"], r["comparisons"], r["writes"]) for k, r in res.items()})

print("Experiment 3: worst case (200 numbers in reverse order)")
res = sort_all(list(range(200, 0, -1)))
print({k: (r["operations"], r["comparisons"], r["writes"]) for k, r in res.items()})
