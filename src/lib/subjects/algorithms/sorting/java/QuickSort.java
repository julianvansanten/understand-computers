import java.util.Random;

public class QuickSort {
    private static final Random RANDOM = new Random();

    public static int[] sort(int[] a, String pivot) {
        sort(a, pivot, 0, a.length - 1);
        return a;
    }

    private static void sort(int[] a, String pivot, int low, int high) {
        if (low >= high) {
            return;
        }
        int p = switch (pivot) { // @pivot begin
            case "last" -> high;
            case "middle" -> (low + high) / 2;
            default -> low + RANDOM.nextInt(high - low + 1);
        };
        swap(a, p, high); // @pivot end
        int boundary = low;
        for (int i = low; i < high; i++) {
            if (a[i] < a[high]) { // @compare
                swap(a, i, boundary); // @swap
                boundary++;
            }
        }
        swap(a, boundary, high); // @placed
        sort(a, pivot, low, boundary - 1);
        sort(a, pivot, boundary + 1, high);
    }

    private static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }
}
