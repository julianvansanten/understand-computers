import random


def quicksort(a, pivot="last", low=0, high=None):
    if high is None:
        high = len(a) - 1
    if low >= high:
        return a
    if pivot == "last":  # @pivot
        p = high
    elif pivot == "middle":
        p = (low + high) // 2
    else:
        p = random.randint(low, high)
    a[p], a[high] = a[high], a[p]
    boundary = low
    for i in range(low, high):
        if a[i] < a[high]:  # @compare
            a[i], a[boundary] = a[boundary], a[i]  # @swap
            boundary += 1
    a[boundary], a[high] = a[high], a[boundary]  # @placed
    quicksort(a, pivot, low, boundary - 1)
    quicksort(a, pivot, boundary + 1, high)
    return a
