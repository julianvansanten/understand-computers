import java.util.Arrays;

public class MergeSort {
    public static int[] sort(int[] a) {
        if (a.length <= 1) {
            return a;
        }
        int middle = a.length / 2; // @split begin
        int[] left = sort(Arrays.copyOfRange(a, 0, middle));
        int[] right = sort(Arrays.copyOfRange(a, middle, a.length)); // @split end
        int[] result = new int[a.length];
        int i = 0, j = 0, k = 0;
        while (i < left.length && j < right.length) {
            if (left[i] <= right[j]) { // @compare
                result[k++] = left[i++]; // @place
            } else {
                result[k++] = right[j++];
            }
        }
        while (i < left.length) { // @rest begin
            result[k++] = left[i++];
        }
        while (j < right.length) {
            result[k++] = right[j++];
        } // @rest end
        return result;
    }
}
