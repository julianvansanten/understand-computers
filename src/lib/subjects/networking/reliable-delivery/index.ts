import { defineVisualization } from '#lib/platform/visualization.ts';
import Info from './Info.svelte';
import { messages } from './messages.ts';
import { model, pseudocode } from './model.ts';
import { parameters } from './parameters.ts';
import Stage from './Stage.svelte';

export default defineVisualization({
	version: 2,
	pace: 300,
	parameters,
	model,
	Stage,
	Info,
	messages,
	legend: ['idle', 'candidate', 'active', 'done', 'failed'],
	stats: ['sent', 'resent', 'lost', 'delivered', 'throughput'],
	pseudocode
});
