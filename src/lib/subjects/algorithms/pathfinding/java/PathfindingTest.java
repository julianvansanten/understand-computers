import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

/** Checks every search against Bellman-Ford on random graphs. Exits with 1 on the first difference. */
public class PathfindingTest {
    public static void main(String[] args) {
        Random random = new Random(1);
        int checks = 0;
        for (int round = 0; round < 200; round++) {
            int n = 1 + random.nextInt(12);
            double[][] points = new double[n][];
            Map<Integer, Map<Integer, Double>> graph = new HashMap<>();
            for (int i = 0; i < n; i++) {
                points[i] = new double[] {random.nextDouble() * 10, random.nextDouble() * 10};
                graph.put(i, new HashMap<>());
            }
            // Every edge weighs at least its length, so a straight line never overestimates.
            for (int a = 0; a < n; a++) {
                for (int b = a + 1; b < n; b++) {
                    if (random.nextDouble() < 0.3) {
                        double weight = distance(points[a], points[b]) * (1 + 2 * random.nextDouble());
                        graph.get(a).put(b, weight);
                        graph.get(b).put(a, weight);
                    }
                }
            }
            int start = random.nextInt(n), goal = random.nextInt(n);
            double best = cheapest(graph, start, goal, true);
            Map<String, List<Integer>> found = new HashMap<>();
            found.put("dijkstra", Dijkstra.search(graph, start, goal));
            found.put("astar straight line", AStar.search(graph, start, goal, node -> distance(points[node], points[goal])));
            found.put("astar zero", AStar.search(graph, start, goal, node -> 0));
            for (var entry : found.entrySet()) {
                check(entry.getKey(), graph, start, goal, entry.getValue(), best, true);
                checks++;
            }
            check("bfs", graph, start, goal, Bfs.search(graph, start, goal), cheapest(graph, start, goal, false), false);
            checks++;
        }
        System.out.println("PathfindingTest: " + checks + " checks passed");
    }

    static void check(String name, Map<Integer, Map<Integer, Double>> graph, int start, int goal,
            List<Integer> path, double expected, boolean weighted) {
        boolean ok;
        if (expected == Double.POSITIVE_INFINITY) {
            ok = path == null;
        } else {
            ok = path != null && path.get(0) == start && path.get(path.size() - 1) == goal;
            double length = 0;
            for (int i = 1; ok && i < path.size(); i++) {
                Double weight = graph.get(path.get(i - 1)).get(path.get(i));
                ok = weight != null;
                length += weighted && ok ? weight : 1;
            }
            ok = ok && Math.abs(length - expected) < 1e-9;
        }
        if (!ok) {
            System.err.println(name + " failed: " + graph + " from " + start + " to " + goal + ": " + path);
            System.exit(1);
        }
    }

    /** Bellman-Ford: slow but simple, to check the others against. */
    static double cheapest(Map<Integer, Map<Integer, Double>> graph, int start, int goal, boolean weighted) {
        double[] best = new double[graph.size()];
        java.util.Arrays.fill(best, Double.POSITIVE_INFINITY);
        best[start] = 0;
        for (int round = 0; round < graph.size(); round++) {
            for (int a : graph.keySet()) {
                for (var edge : graph.get(a).entrySet()) {
                    best[edge.getKey()] = Math.min(best[edge.getKey()], best[a] + (weighted ? edge.getValue() : 1));
                }
            }
        }
        return best[goal];
    }

    static double distance(double[] a, double[] b) {
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
}
