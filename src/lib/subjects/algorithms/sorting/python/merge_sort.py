def merge_sort(a):
    if len(a) <= 1:
        return a
    middle = len(a) // 2  # @split begin
    left = merge_sort(a[:middle])
    right = merge_sort(a[middle:])  # @split end
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # @compare
            result.append(left[i])  # @place
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]  # @rest
