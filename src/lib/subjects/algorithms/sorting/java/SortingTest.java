import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.function.UnaryOperator;

/** Checks every sort against Arrays.sort. Exits with 1 on the first difference. */
public class SortingTest {
    public static void main(String[] args) {
        List<String> names = List.of("bubble", "insertion", "merge", "quick last", "quick middle", "quick random");
        List<UnaryOperator<int[]>> sorts = List.of(
                BubbleSort::sort,
                InsertionSort::sort,
                MergeSort::sort,
                a -> QuickSort.sort(a, "last"),
                a -> QuickSort.sort(a, "middle"),
                a -> QuickSort.sort(a, "random"));
        Random random = new Random(1);
        List<int[]> cases = new ArrayList<>(List.of(new int[] {}, new int[] {1}, new int[] {2, 1}, new int[] {3, 3, 3}));
        for (int n = 0; n < 300; n++) {
            int bound = random.nextBoolean() ? 5 : 100;
            cases.add(random.ints(random.nextInt(41), -5, bound + 1).toArray());
        }
        for (int s = 0; s < sorts.size(); s++) {
            for (int[] input : cases) {
                int[] expected = input.clone();
                Arrays.sort(expected);
                int[] actual = sorts.get(s).apply(input.clone());
                if (!Arrays.equals(actual, expected)) {
                    System.err.println(names.get(s) + " failed on " + Arrays.toString(input) + ": " + Arrays.toString(actual));
                    System.exit(1);
                }
            }
        }
        System.out.println("SortingTest: " + sorts.size() * cases.size() + " checks passed");
    }
}
