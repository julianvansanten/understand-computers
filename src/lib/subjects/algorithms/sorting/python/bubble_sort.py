def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:  # @compare
                a[i], a[i + 1] = a[i + 1], a[i]  # @swap
                swapped = True
        # a[end] is now in its final place  # @placed
        if not swapped:  # @early
            break
    return a
