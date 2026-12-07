import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import java.util.Set;
import java.util.function.IntToDoubleFunction;

public class AStar {
    public static List<Integer> search(
            Map<Integer, Map<Integer, Double>> graph, int start, int goal, IntToDoubleFunction estimate) {
        Map<Integer, Double> cost = new HashMap<>(Map.of(start, 0.0)); // @init begin
        Map<Integer, Integer> via = new HashMap<>();
        via.put(start, null);
        PriorityQueue<double[]> frontier = new PriorityQueue<>((x, y) -> Double.compare(x[0], y[0]));
        frontier.add(new double[] {estimate.applyAsDouble(start), start});
        Set<Integer> visited = new HashSet<>(); // @init end
        while (!frontier.isEmpty()) {
            int node = (int) frontier.poll()[1]; // @take
            if (!visited.add(node)) {
                continue;
            }
            if (node == goal) { // @goal
                return path(via, goal);
            }
            for (var edge : graph.get(node).entrySet()) { // @neighbors
                int neighbor = edge.getKey();
                if (visited.contains(neighbor)) {
                    continue;
                }
                double newCost = cost.get(node) + edge.getValue();
                if (!cost.containsKey(neighbor) || newCost < cost.get(neighbor)) {
                    cost.put(neighbor, newCost); // @update begin
                    via.put(neighbor, node);
                    frontier.add(new double[] {newCost + estimate.applyAsDouble(neighbor), neighbor}); // @update end
                }
            }
        }
        return null;
    }

    static List<Integer> path(Map<Integer, Integer> via, Integer node) {
        List<Integer> nodes = new ArrayList<>();
        while (node != null) {
            nodes.add(node);
            node = via.get(node);
        }
        Collections.reverse(nodes);
        return nodes;
    }
}
