import random
import unittest

from bubble_sort import bubble_sort
from insertion_sort import insertion_sort
from merge_sort import merge_sort
from quicksort import quicksort

SORTS = {
    "bubble": bubble_sort,
    "insertion": insertion_sort,
    "merge": merge_sort,
    "quick last": lambda a: quicksort(a, "last"),
    "quick middle": lambda a: quicksort(a, "middle"),
    "quick random": lambda a: quicksort(a, "random"),
}


def cases():
    rng = random.Random(1)
    yield from ([], [1], [2, 1], [1, 2], [3, 3, 3], list(range(20, 0, -1)), list(range(20)))
    for _ in range(300):
        n = rng.randint(0, 40)
        yield [rng.randint(-5, 5 if rng.random() < 0.5 else 100) for _ in range(n)]


class TestSorting(unittest.TestCase):
    def test_sorts_like_sorted(self):
        for name, sort in SORTS.items():
            for case in cases():
                with self.subTest(name=name, case=case):
                    self.assertEqual(sort(list(case)), sorted(case))


if __name__ == "__main__":
    unittest.main()
