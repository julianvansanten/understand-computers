from collections import deque


def bfs(graph, start, goal):
    frontier = deque([start])  # @init
    via = {start: None}
    while frontier:
        node = frontier.popleft()  # @take
        if node == goal:  # @goal
            return path(via, goal)
        for neighbor, _weight in graph[node]:  # @neighbors
            if neighbor not in via:
                via[neighbor] = node  # @update
                frontier.append(neighbor)
    return None


def path(via, node):
    nodes = []
    while node is not None:
        nodes.append(node)
        node = via[node]
    return nodes[::-1]
