import { defineVisualization } from '#lib/platform/visualization.ts';
import { haskell } from './haskell.ts';
import { messages } from './messages.ts';
import { model } from './model.ts';
import { parameters } from './parameters.ts';
import Stage from './Stage.svelte';

export default defineVisualization({
	version: 1,
	pace: 2,
	parameters,
	model,
	Stage,
	messages,
	legend: ['idle', 'candidate', 'active', 'done', 'failed'],
	stats: ['tests', 'kept'],
	code: { Haskell: haskell }
});
