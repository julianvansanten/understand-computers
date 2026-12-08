import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

const sliding = (v: Record<string, unknown>) => v.protocol === 'sliding-window';
const sizes = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

export const parameters = defineParameters({
	protocol: choice(['stop-and-wait', 'sliding-window'], 'stop-and-wait'),
	sws: range({ min: 2, max: 8, step: 1, default: 4, when: sliding }),
	// A receive window larger than the send window makes no sense (the book says so too).
	rws: choice(sizes, '4', {
		when: sliding,
		available: (v) => sizes.slice(0, v.sws as number)
	}),
	packets: range({ min: 4, max: 24, step: 1, default: 10 }),
	loss: range({ min: 0, max: 50, step: 5, default: 20, unit: '%' }),
	latency: range({ min: 100, max: 1000, step: 50, default: 300, unit: ' ms' }),
	timeout: range({ min: 200, max: 4000, step: 100, default: 1200, unit: ' ms' })
});
export type DeliveryValues = ParameterValues<typeof parameters>;
