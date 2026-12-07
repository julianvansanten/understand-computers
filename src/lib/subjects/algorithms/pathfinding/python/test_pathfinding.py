import math
import random
import unittest

from astar import astar
from bfs import bfs
from dijkstra import dijkstra


def random_graph(rng, n):
    """Points in a plane; every edge weighs at least its length, so a straight line never overestimates."""
    points = {node: (rng.uniform(0, 10), rng.uniform(0, 10)) for node in range(n)}
    graph = {node: [] for node in points}
    for a in points:
        for b in points:
            if a < b and rng.random() < 0.3:
                weight = math.dist(points[a], points[b]) * rng.uniform(1, 3)
                graph[a].append((b, weight))
                graph[b].append((a, weight))
    return graph, points


def length(graph, path):
    return sum(dict(graph[a])[b] for a, b in zip(path, path[1:]))


def cheapest(graph, start, goal, weighted=True):
    """Bellman-Ford: slow but simple, to check the others against."""
    best = {node: math.inf for node in graph}
    best[start] = 0
    for _ in graph:
        for a in graph:
            for b, weight in graph[a]:
                best[b] = min(best[b], best[a] + (weight if weighted else 1))
    return best[goal]


class TestPathfinding(unittest.TestCase):
    def test_against_bellman_ford(self):
        rng = random.Random(1)
        for _ in range(200):
            graph, points = random_graph(rng, rng.randint(1, 12))
            start, goal = rng.randrange(len(graph)), rng.randrange(len(graph))
            straight = lambda node: math.dist(points[node], points[goal])
            expected = cheapest(graph, start, goal)
            found = {
                "dijkstra": dijkstra(graph, start, goal),
                "astar straight line": astar(graph, start, goal, straight),
                "astar zero": astar(graph, start, goal, lambda node: 0),
            }
            for name, path in found.items():
                with self.subTest(name=name, graph=graph, start=start, goal=goal):
                    if expected == math.inf:
                        self.assertIsNone(path)
                    else:
                        self.assertEqual((path[0], path[-1]), (start, goal))
                        self.assertAlmostEqual(length(graph, path), expected)
            path = bfs(graph, start, goal)
            with self.subTest(name="bfs", graph=graph, start=start, goal=goal):
                if expected == math.inf:
                    self.assertIsNone(path)
                else:
                    self.assertEqual((path[0], path[-1]), (start, goal))
                    self.assertEqual(len(path) - 1, cheapest(graph, start, goal, weighted=False))
                    self.assertTrue(all(b in dict(graph[a]) for a, b in zip(path, path[1:])))


if __name__ == "__main__":
    unittest.main()
