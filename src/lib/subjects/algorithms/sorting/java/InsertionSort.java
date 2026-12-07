public class InsertionSort {
    public static int[] sort(int[] a) {
        for (int i = 1; i < a.length; i++) { // @take
            for (int j = i; j > 0; j--) {
                if (a[j - 1] <= a[j]) { // @compare
                    break;
                }
                int temp = a[j - 1]; // @swap begin
                a[j - 1] = a[j];
                a[j] = temp; // @swap end
            }
        }
        return a;
    }
}
