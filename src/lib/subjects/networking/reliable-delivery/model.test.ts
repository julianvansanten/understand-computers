import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { maxRate, model, pseudocode, roundTrip } from './model.ts';
import { parameters, type DeliveryValues } from './parameters.ts';

const base: DeliveryValues = {
	protocol: 'sliding-window',
	sws: 4,
	rws: '4',
	packets: 10,
	loss: 20,
	latency: 300,
	timeout: 1200
};
const run = (change: Partial<DeliveryValues> = {}, seed = 1) =>
	collectFrames(model, { params: { ...base, ...change }, seed, actions: [] });
const end = (change: Partial<DeliveryValues> = {}, seed = 1) => run(change, seed).frames.at(-1)!;

const variants: Partial<DeliveryValues>[] = [
	{ protocol: 'stop-and-wait' },
	{ rws: '1' },
	{ rws: '2' },
	{ rws: '4' },
	{ sws: 8, rws: '8' }
];

describe.each(variants)('%j', (variant) => {
	it('delivers everything in order, whatever is lost', () => {
		for (const loss of [0, 20, 50]) {
			for (const timeout of [200, 1200, 4000]) {
				for (const seed of [1, 2, 3, 4, 5]) {
					const { frames, truncated } = run({ ...variant, loss, timeout }, seed);
					const last = frames.at(-1)!;
					expect(truncated).toBe(false);
					expect(last.explain.key).toBe('finished');
					expect(last.state.lfr).toBe(9);
					expect(last.stats!.delivered).toBe(10);
				}
			}
		}
	});

	it('keeps both window rules in every step', () => {
		for (const seed of [1, 2, 3]) {
			for (const { state } of run({ ...variant, loss: 40 }, seed).frames) {
				expect(state.lfs - state.lar).toBeLessThanOrEqual(state.sws);
				expect(state.laf - state.lfr).toBeLessThanOrEqual(state.rws);
				expect(state.lar).toBeLessThanOrEqual(state.lfr);
				// Only frames inside the receive window are kept out of order.
				for (const kept of state.buffered) {
					expect(kept).toBeGreaterThan(state.lfr);
					expect(kept).toBeLessThanOrEqual(state.laf);
				}
			}
		}
	});

	it('shows every message from the step it is sent, also the last ACK', () => {
		for (const seed of [1, 2, 3]) {
			const { frames } = run({ ...variant, loss: 30 }, seed);
			const seen = new Set<number>();
			for (const { t, state } of frames) {
				for (const message of state.messages) {
					if (message.sentAt === t) seen.add(message.id);
					expect(seen).toContain(message.id);
				}
			}
		}
	});

	it('never goes faster than the maximum rate', () => {
		for (const latency of [100, 300, 1000]) {
			const params = { ...variant, loss: 0, latency, timeout: 4000 };
			expect(end(params).stats!.throughput!).toBeLessThanOrEqual(
				maxRate({ ...base, ...params }).rate + 1e-9
			);
		}
	});

	it('only highlights existing pseudocode lines', () => {
		const ids = pseudocode({ ...base, ...variant }).map((line) => line.id);
		for (const { codeLine } of run({ ...variant, loss: 40 }).frames) {
			if (codeLine) expect(ids).toContain(codeLine);
		}
	});
});

it('resends nothing without loss and with enough patience', () => {
	for (const protocol of parameters.protocol.options) {
		expect(end({ protocol, loss: 0, timeout: 4000 }).stats).toMatchObject({
			sent: 10,
			resent: 0,
			lost: 0
		});
	}
});

it('a timeout resends only that one frame', () => {
	const frames = run({ loss: 30 }, 2).frames;
	const timeouts = frames.filter((frame) => frame.explain.key === 'timeout').length;
	expect(timeouts).toBeGreaterThan(0);
	expect(frames.at(-1)!.stats!.resent).toBeLessThanOrEqual(timeouts);
});

it('a larger receive window keeps early frames instead of discarding them', () => {
	const discarded = (rws: DeliveryValues['rws']) =>
		[1, 2, 3, 4, 5]
			.flatMap((seed) => run({ rws, loss: 30 }, seed).frames)
			.filter((frame) => frame.explain.key === 'receive.discard').length;
	expect(discarded('4')).toBeLessThan(discarded('1'));
});

it('computes the maximum rate from the chosen values', () => {
	expect(roundTrip({ ...base, latency: 300 })).toBe(680);
	expect(maxRate({ ...base, protocol: 'stop-and-wait', latency: 300 }).rate).toBeCloseTo(
		1000 / 680
	);
	expect(maxRate({ ...base, sws: 4, latency: 300 }).rate).toBeCloseTo(4000 / 680);
	// A big window on a short line is limited by the link: one frame per 80 ms.
	expect(maxRate({ ...base, sws: 8, latency: 100 }).rate).toBeCloseTo(12.5);
	const lossless = end({ sws: 4, loss: 0, latency: 300, timeout: 4000 }).stats!.throughput!;
	expect(lossless).toBeGreaterThan(
		2 * end({ protocol: 'stop-and-wait', loss: 0, timeout: 4000 }).stats!.throughput!
	);
});

it('offers no receive window larger than the send window', () => {
	expect(parameters.rws.available!({ sws: 3 })).toEqual(['1', '2', '3']);
});
