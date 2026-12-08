import { defineMessages } from '#lib/platform/i18n/translate.ts';

export const messages = defineMessages({
	nl: {
		'stage.label': 'Tijddiagram van pakketten en bevestigingen tussen verzender en ontvanger',
		'row.sender': 'Verzender',
		'row.receiver': 'Ontvanger',
		timer: 'timeout van {number} over {left} ms',
		'param.protocol': 'Protocol',
		'param.protocol.stop-and-wait': 'Stop-and-wait',
		'param.protocol.sliding-window': 'Sliding window',
		'param.sws': 'Zendvenster (SWS)',
		'param.rws': 'Ontvangstvenster (RWS)',
		'param.rws.1': '1',
		'param.rws.2': '2',
		'param.rws.3': '3',
		'param.rws.4': '4',
		'param.rws.5': '5',
		'param.rws.6': '6',
		'param.rws.7': '7',
		'param.rws.8': '8',
		'param.packets': 'Aantal pakketten',
		'param.loss': 'Kans op verlies',
		'param.latency': 'Reistijd',
		'param.timeout': 'Timeout',
		'stat.sent': 'Verzonden',
		'stat.resent': 'Opnieuw verzonden',
		'stat.lost': 'Verloren onderweg',
		'stat.delivered': 'Op volgorde ontvangen',
		'stat.throughput': 'Pakketten per seconde',
		'legend.idle': 'Nog niet verzonden of ontvangen',
		'legend.candidate': 'Verzonden maar niet bevestigd, of buiten volgorde bewaard',
		'legend.active': 'Onderweg, of een venster (rand)',
		'legend.done': 'Bevestigd, of op volgorde ontvangen',
		'legend.failed': 'Verloren',
		'info.title': 'Vensters en snelheid',
		'info.windows': 'Vensters',
		'info.sender': 'Zender',
		'info.receiver': 'Ontvanger',
		'info.minusOne': '-1 betekent: nog geen enkel pakket.',
		'info.rate': 'Maximale verzendsnelheid',
		'info.rtt': 'RTT = {transmission} ms versturen + 2 × {latency} ms reistijd = {rtt} ms.',
		'info.rate.single':
			'Stop-and-wait: 1 pakket per RTT = 1000 / {rtt} = {rate} pakketten per seconde.',
		'info.rate.window':
			'Sliding window: SWS pakketten per RTT = {sws} × 1000 / {rtt} = {rate} pakketten per seconde.',
		'info.rate.link':
			'Maar de verbinding verstuurt hoogstens 1 pakket per {transmission} ms = {link} pakketten per seconde.',
		'info.rate.result':
			'Maximaal {rate} pakketten per seconde, ongeveer {kbps} kbps bij pakketten van 1 KB.',
		'info.rate.note': 'Bij verlies en timeouts is de werkelijke snelheid lager (zie Tellingen).',
		start:
			'De verzender moet {total} pakketten bezorgen, met SWS = {sws} en RWS = {rws}. A staat voor een bevestiging (ACK).',
		send: 'De verzender stuurt pakket {number}. Nu is LFS = {lfs}.',
		resend: 'De verzender stuurt pakket {number} opnieuw.',
		'lost.data': 'Pakket {number} is verloren. De verzender weet dat nog niet.',
		'lost.ack': 'Bevestiging A{number} is verloren. De verzender weet dat nog niet.',
		'receive.inOrder':
			'Pakket {number} is ontvangen. Nu is LFR = {lfr} en LAF = {laf}; de ontvanger stuurt A{lfr}.',
		'receive.buffered':
			'Pakket {number} valt in het venster maar komt te vroeg: de ontvanger bewaart het en stuurt A{lfr}.',
		'receive.discard':
			'Pakket {number} valt buiten het venster (LFR = {lfr}, LAF = {laf}) en wordt weggegooid.',
		'ack.new':
			'A{ack} ontvangen: alles tot en met {ack} is aangekomen. LAR = {lar}, het venster schuift op.',
		'ack.old': 'A{ack} is niet nieuw en verandert niets.',
		timeout:
			'Timeout voor pakket {number}: er kwam geen bevestiging. Alleen {number} gaat opnieuw.',
		finished: 'Alle {total} pakketten zijn bezorgd. Daarvoor zijn er {sent} verzonden.'
	},
	en: {
		'stage.label': 'Time diagram of packets and acknowledgements between sender and receiver',
		'row.sender': 'Sender',
		'row.receiver': 'Receiver',
		timer: 'timeout of {number} in {left} ms',
		'param.protocol': 'Protocol',
		'param.protocol.stop-and-wait': 'Stop-and-wait',
		'param.protocol.sliding-window': 'Sliding window',
		'param.sws': 'Send window (SWS)',
		'param.rws': 'Receive window (RWS)',
		'param.rws.1': '1',
		'param.rws.2': '2',
		'param.rws.3': '3',
		'param.rws.4': '4',
		'param.rws.5': '5',
		'param.rws.6': '6',
		'param.rws.7': '7',
		'param.rws.8': '8',
		'param.packets': 'Amount of packets',
		'param.loss': 'Chance of loss',
		'param.latency': 'Travel time',
		'param.timeout': 'Timeout',
		'stat.sent': 'Sent',
		'stat.resent': 'Sent again',
		'stat.lost': 'Lost on the way',
		'stat.delivered': 'Received in order',
		'stat.throughput': 'Packets per second',
		'legend.idle': 'Not sent or received yet',
		'legend.candidate': 'Sent but not acknowledged, or kept out of order',
		'legend.active': 'On the way, or a window (outline)',
		'legend.done': 'Acknowledged, or received in order',
		'legend.failed': 'Lost',
		'info.title': 'Windows and speed',
		'info.windows': 'Windows',
		'info.sender': 'Sender',
		'info.receiver': 'Receiver',
		'info.minusOne': '-1 means: no packet yet.',
		'info.rate': 'Maximum sending rate',
		'info.rtt': 'RTT = {transmission} ms to send + 2 × {latency} ms travel = {rtt} ms.',
		'info.rate.single':
			'Stop-and-wait: 1 packet per RTT = 1000 / {rtt} = {rate} packets per second.',
		'info.rate.window':
			'Sliding window: SWS packets per RTT = {sws} × 1000 / {rtt} = {rate} packets per second.',
		'info.rate.link':
			'But the link sends at most 1 packet per {transmission} ms = {link} packets per second.',
		'info.rate.result': 'At most {rate} packets per second, about {kbps} kbps with 1 KB packets.',
		'info.rate.note': 'With loss and timeouts the real rate is lower (see Counts).',
		start:
			'The sender must deliver {total} packets, with SWS = {sws} and RWS = {rws}. A stands for an acknowledgement (ACK).',
		send: 'The sender sends packet {number}. Now LFS = {lfs}.',
		resend: 'The sender sends packet {number} again.',
		'lost.data': 'Packet {number} is lost. The sender does not know yet.',
		'lost.ack': 'Acknowledgement A{number} is lost. The sender does not know yet.',
		'receive.inOrder':
			'Packet {number} is received. Now LFR = {lfr} and LAF = {laf}; the receiver sends A{lfr}.',
		'receive.buffered':
			'Packet {number} is inside the window but early: the receiver keeps it and sends A{lfr}.',
		'receive.discard':
			'Packet {number} is outside the window (LFR = {lfr}, LAF = {laf}) and is discarded.',
		'ack.new':
			'A{ack} received: everything up to and including {ack} has arrived. LAR = {lar}, the window moves on.',
		'ack.old': 'A{ack} is not new and changes nothing.',
		timeout: 'Timeout for packet {number}: no acknowledgement came. Only {number} is sent again.',
		finished: 'All {total} packets are delivered. That took {sent} transmissions.'
	}
});
