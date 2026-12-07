import { defineVisualization } from '#lib/platform/visualization.ts';
import { messages } from './messages.ts';
import { model, pseudocode } from './model.ts';
import { parameters } from './parameters.ts';
import Stage from './Stage.svelte';
import bubble from './python/bubble_sort.py?raw';
import insertion from './python/insertion_sort.py?raw';
import merge from './python/merge_sort.py?raw';
import quick from './python/quicksort.py?raw';

import bubbleJava from './java/BubbleSort.java?raw';
import insertionJava from './java/InsertionSort.java?raw';
import mergeJava from './java/MergeSort.java?raw';
import quickJava from './java/QuickSort.java?raw';

const python = { bubble, insertion, merge, quick };
const java = { bubble: bubbleJava, insertion: insertionJava, merge: mergeJava, quick: quickJava };

export default defineVisualization({
	version: 1,
	pace: 3,
	parameters,
	model,
	Stage,
	messages,
	legend: ['idle', 'candidate', 'active', 'done'],
	stats: ['comparisons', 'moves'],
	pseudocode,
	code: { Python: ({ algorithm }) => python[algorithm], Java: ({ algorithm }) => java[algorithm] }
});
