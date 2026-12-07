public class BubbleSort {
    public static int[] sort(int[] a) {
        for (int end = a.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int i = 0; i < end; i++) {
                if (a[i] > a[i + 1]) { // @compare
                    int temp = a[i]; // @swap begin
                    a[i] = a[i + 1];
                    a[i + 1] = temp; // @swap end
                    swapped = true;
                }
            }
            // a[end] is now in its final place // @placed
            if (!swapped) { // @early
                break;
            }
        }
        return a;
    }
}
