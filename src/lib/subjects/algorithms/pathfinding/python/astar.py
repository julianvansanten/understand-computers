import heapq


def astar(graph, start, goal, estimate):
    cost = {start: 0}  # @init
    via = {start: None}
    frontier = [(estimate(start), start)]
    visited = set()
    while frontier:
        _priority, node = heapq.heappop(frontier)  # @take
        if node in visited:
            continue
        visited.add(node)
        if node == goal:  # @goal
            return path(via, goal)
        for neighbor, weight in graph[node]:  # @neighbors
            if neighbor in visited:
                continue
            new_cost = cost[node] + weight
            if neighbor not in cost or new_cost < cost[neighbor]:
                cost[neighbor] = new_cost  # @update
                via[neighbor] = node
                heapq.heappush(frontier, (new_cost + estimate(neighbor), neighbor))
    return None


def path(via, node):
    nodes = []
    while node is not None:
        nodes.append(node)
        node = via[node]
    return nodes[::-1]
