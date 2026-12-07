import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Bfs {
    public static List<Integer> search(Map<Integer, Map<Integer, Double>> graph, int start, int goal) {
        ArrayDeque<Integer> frontier = new ArrayDeque<>(List.of(start)); // @init begin
        Map<Integer, Integer> via = new HashMap<>();
        via.put(start, null); // @init end
        while (!frontier.isEmpty()) {
            int node = frontier.poll(); // @take
            if (node == goal) { // @goal
                return path(via, goal);
            }
            for (int neighbor : graph.get(node).keySet()) { // @neighbors
                if (!via.containsKey(neighbor)) {
                    via.put(neighbor, node); // @update begin
                    frontier.add(neighbor); // @update end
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
