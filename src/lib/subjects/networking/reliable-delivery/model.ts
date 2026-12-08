import { EventQueue } from '#lib/platform/engine/events.ts';
import type { Frame, Model } from '#lib/platform/engine/model.ts';
import { createRng } from '#lib/platform/engine/rng.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { CodeLine } from '#lib/platform/visualization.ts';
import type { DeliveryValues } from './parameters.ts';

/** Time the sender needs to put one packet on the link, in virtual ms. */
export const TRANSMISSION = 80;

export interface Message {
	id: number;
	kind: 'data' | 'ack';
	/** The frame number; for an ACK the last frame received in order (a cumulative ACK). */
	number: number;
	sentAt: number;
	arrivesAt: number;
	/** Moment it disappears, if it is lost. */
	lostAt: number | null;
}

/** The book's names: SWS, LAR, LFS at the sender; RWS, LFR, LAF at the receiver. -1 is "none yet". */
export interface DeliveryState {
	total: number;
	sws: number;
	rws: number;
	lar: number;
	lfs: number;
	lfr: number;
	laf: number;
	/** Frames the receiver holds that arrived out of order. */
	buffered: number[];
	messages: Message[];
	/** Running timers: frame number and when it expires. */
	timers: { number: number; endsAt: number }[];
	/** Milliseconds of history that the drawing may show. */
	span: number;
}

export const windowSizes = (params: DeliveryValues) =>
	params.protocol === 'stop-and-wait'
		? { sws: 1, rws: 1 }
		: { sws: params.sws, rws: Math.min(params.sws, Number(params.rws)) };

/** One frame out and its ACK back: putting the frame on the link, plus travel both ways. */
export const roundTrip = (params: DeliveryValues) => TRANSMISSION + 2 * params.latency;

/** Frames per second without loss: SWS frames per RTT, but never more than the link carries. */
export function maxRate(params: DeliveryValues) {
	const perRoundTrip = (windowSizes(params).sws * 1000) / roundTrip(params);
	const link = 1000 / TRANSMISSION;
	return { perRoundTrip, link, rate: Math.min(perRoundTrip, link) };
}

export const model: Model<DeliveryValues, DeliveryState> = {
	*run({ params, seed }) {
		const link = new ReliableLink(params, seed);
		link.emit('start', { total: params.packets, ...windowSizes(params) }, 'start');
		link.fill();
		do {
			yield* link.frames.splice(0);
		} while (!link.finished && link.clock.next());
	}
};

// Stop-and-wait is the sliding window with SWS = RWS = 1.
class ReliableLink {
	readonly clock = new EventQueue();
	frames: Frame<DeliveryState>[] = [];
	private rng;
	private sws: number;
	private rws: number;
	private span: number;
	private lar = -1;
	private lfs = -1;
	private lfr = -1;
	private buffered = new Set<number>();
	private messages: Message[] = [];
	private nextId = 0;
	private queue: { number: number; again: boolean }[] = [];
	private sending = false;
	private timers = new Map<number, { token: number; endsAt: number }>();
	private tokens = 0;
	private stats = { sent: 0, resent: 0, lost: 0, delivered: 0, throughput: 0 };

	constructor(
		private params: DeliveryValues,
		seed: number
	) {
		this.rng = createRng(seed);
		({ sws: this.sws, rws: this.rws } = windowSizes(params));
		this.span = Math.max(2000, params.latency * 5);
	}

	get finished() {
		return this.lar >= this.params.packets - 1;
	}

	emit(key: string, values: MessageValues, codeLine?: string) {
		const { now } = this.clock;
		this.messages = this.messages.filter((m) => (m.lostAt ?? m.arrivesAt) > now - this.span);
		this.stats.delivered = this.lfr + 1;
		this.stats.throughput = now > 0 ? (this.lfr + 1) / (now / 1000) : 0;
		this.frames.push({
			t: now,
			state: {
				total: this.params.packets,
				sws: this.sws,
				rws: this.rws,
				lar: this.lar,
				lfs: this.lfs,
				lfr: this.lfr,
				laf: this.lfr + this.rws,
				buffered: [...this.buffered].sort((a, b) => a - b),
				messages: this.messages,
				timers: [...this.timers].map(([number, { endsAt }]) => ({ number, endsAt })),
				span: this.span
			},
			explain: { key, values: { lar: this.lar, lfs: this.lfs, lfr: this.lfr, ...values } },
			codeLine,
			stats: { ...this.stats }
		});
	}

	/** Sender: while LFS - LAR < SWS, send the next frame. */
	fill() {
		while (this.lfs - this.lar < this.sws && this.lfs < this.params.packets - 1) {
			this.lfs++;
			this.queue.push({ number: this.lfs, again: false });
		}
		this.pump();
	}

	/** The link carries one frame at a time; the others wait their turn. */
	private pump(): void {
		if (this.sending) return;
		const next = this.queue.shift();
		if (!next) return;
		// Acknowledged while it waited: no need to send it any more.
		if (next.number <= this.lar) return this.pump();
		this.stats.sent++;
		if (next.again) this.stats.resent++;
		this.transmit('data', next.number, () => this.receiveFrame(next.number));
		this.startTimer(next.number);
		this.emit(next.again ? 'resend' : 'send', { number: next.number }, 'send');
		this.sending = true;
		this.clock.after(TRANSMISSION, () => {
			this.sending = false;
			this.pump();
		});
	}

	private transmit(kind: Message['kind'], number: number, onArrival: () => void) {
		const { now } = this.clock;
		const duration = (kind === 'data' ? TRANSMISSION : 0) + this.params.latency;
		const lost = this.rng() * 100 < this.params.loss;
		const message: Message = {
			id: this.nextId++,
			kind,
			number,
			sentAt: now,
			arrivesAt: now + duration,
			lostAt: lost ? now + duration * (0.3 + 0.5 * this.rng()) : null
		};
		this.messages = [...this.messages, message];
		if (message.lostAt === null) return this.clock.after(duration, onArrival);
		this.clock.at(message.lostAt, () => {
			this.stats.lost++;
			this.emit(`lost.${kind}`, { number }, 'lost');
		});
	}

	/** Receiver: accept if LFR < SeqNum <= LAF, buffer out-of-order frames, ACK cumulatively. */
	private receiveFrame(number: number) {
		const laf = this.lfr + this.rws;
		const accept = number > this.lfr && number <= laf;
		const inOrder = number === this.lfr + 1;
		if (accept) {
			this.buffered.add(number);
			while (this.buffered.has(this.lfr + 1)) this.buffered.delete(++this.lfr);
		}
		// Send the ACK before emitting, so the frame already shows it on its way.
		// Nothing received in order yet: there is nothing to acknowledge.
		const ack = this.lfr;
		if (ack >= 0) this.transmit('ack', ack, () => this.receiveAck(ack));
		if (accept) {
			const key = inOrder ? 'receive.inOrder' : 'receive.buffered';
			this.emit(key, { number, laf: this.lfr + this.rws }, 'accept');
		} else {
			this.emit('receive.discard', { number, laf }, 'discard');
		}
	}

	/** Sender: a cumulative ACK moves LAR, stops the timers it covers, and opens the window. */
	private receiveAck(ack: number) {
		if (ack <= this.lar) return this.emit('ack.old', { ack }, 'ack');
		this.lar = ack;
		for (const number of this.timers.keys()) if (number <= ack) this.timers.delete(number);
		if (this.finished) {
			return this.emit('finished', { total: this.params.packets, sent: this.stats.sent }, 'ack');
		}
		this.emit('ack.new', { ack }, 'ack');
		this.fill();
	}

	/** Each frame has its own timer; when it expires, only that frame is sent again. */
	private startTimer(number: number) {
		const token = ++this.tokens;
		this.timers.set(number, { token, endsAt: this.clock.now + this.params.timeout });
		this.clock.after(this.params.timeout, () => {
			if (this.timers.get(number)?.token !== token) return;
			this.timers.delete(number);
			this.emit('timeout', { number }, 'timeout');
			this.queue.push({ number, again: true });
			this.pump();
		});
	}
}

const code = {
	'stop-and-wait': [
		{ id: 'start', text: 'sender: frame = 0' },
		{ id: 'send', text: '  send frame; start its timer' },
		{ id: 'ack', text: '  on ACK for frame: frame = frame + 1; send the next' },
		{ id: 'timeout', text: '  on timeout: send the same frame again' },
		{ id: 'lost', text: '  (a frame or ACK may be lost on the way)' },
		{ id: 'accept', text: 'receiver: on the next expected frame: accept, send ACK' },
		{ id: 'discard', text: '  on a duplicate: discard it, send the ACK again' }
	],
	'sliding-window': [
		{ id: 'start', text: 'sender: LAR = -1; LFS = -1' },
		{ id: 'send', text: '  while LFS - LAR < SWS: LFS = LFS + 1; send frame LFS; start its timer' },
		{ id: 'ack', text: '  on ACK n: LAR = max(LAR, n); stop the timers of frames <= n' },
		{ id: 'timeout', text: '  on timeout of frame k: send frame k again; restart its timer' },
		{ id: 'lost', text: '  (a frame or ACK may be lost on the way)' },
		{ id: 'accept', text: 'receiver: on frame k with LFR < k <= LAF: keep it;' },
		{
			id: 'advance',
			text: '    while LFR + 1 is kept: LFR = LFR + 1;  LAF = LFR + RWS; send ACK LFR'
		},
		{ id: 'discard', text: '  on frame k <= LFR or k > LAF: discard it, send ACK LFR again' }
	]
} satisfies Record<DeliveryValues['protocol'], CodeLine[]>;

export const pseudocode = (params: DeliveryValues): CodeLine[] => code[params.protocol];
