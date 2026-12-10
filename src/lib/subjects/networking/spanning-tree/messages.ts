import { defineMessages } from '#lib/platform/i18n/translate.ts';

export const messages = defineMessages({
	nl: {
		'stage.label': 'Netwerk van switches (rondjes) en eindapparaten (vierkantjes)',
		'param.network': 'Netwerk',
		'param.network.ring': 'Ring',
		'param.network.campus': 'Twee kernswitches',
		'param.network.mesh': 'Vermaasd netwerk',
		'stat.round': 'Ronde',
		'stat.messages': 'Configuratieberichten',
		'stat.blocked': 'Geblokkeerde poorten',
		'legend.idle': 'Nog niet beslist, of eindapparaat',
		'legend.candidate': 'Configuratiebericht onderweg (root,afstand)',
		'legend.active': 'Switch die nu iets nieuws leert',
		'legend.done': 'Poort stuurt door: R naar de root, D aangewezen',
		'legend.failed': 'Geblokkeerde poort: stuurt niets door',
		'port.root': 'R',
		'port.designated': 'D',
		'table.caption': 'Wat elke switch denkt: (root, afstand) en zijn poorten',
		'table.switch': 'Switch',
		'table.config': '(root, afstand)',
		'table.via': 'Rootpoort',
		'table.blocked': 'Geblokkeerd',
		start:
			'Elke switch heeft een uniek ID. Zolang hij niets beters hoort, denkt elke switch dat hij zelf de root is, op afstand 0.',
		send: 'Ronde {round}: elke switch stuurt zijn configuratiebericht (root, afstand, zichzelf) over elke poort waarvoor hij aangewezen is. Dat zijn {count} berichten.',
		'update.root':
			'{me} hoort via {via} over een betere root: {root}, op {distance} hops. De poort naar {via} wordt zijn rootpoort.',
		'update.ports':
			'{me} kijkt per poort of zijn eigen bericht beter is dan wat hij daar hoorde. Aangewezen richting {designated}, geblokkeerd richting {blocked}.',
		stable:
			'Ronde {round}: geen enkele switch veranderde nog iets. De spanning tree staat. Geblokkeerde poorten: {blocked}. Daardoor zijn er geen lussen meer. Alleen de root maakt nog berichten; de anderen geven ze door.'
	},
	en: {
		'stage.label': 'Network of switches (circles) and end nodes (squares)',
		'param.network': 'Network',
		'param.network.ring': 'Ring',
		'param.network.campus': 'Two core switches',
		'param.network.mesh': 'Meshed network',
		'stat.round': 'Round',
		'stat.messages': 'Configuration messages',
		'stat.blocked': 'Blocked ports',
		'legend.idle': 'Not decided yet, or end node',
		'legend.candidate': 'Configuration message on its way (root,distance)',
		'legend.active': 'Switch that is learning something new',
		'legend.done': 'Port forwards: R towards the root, D designated',
		'legend.failed': 'Blocked port: forwards nothing',
		'port.root': 'R',
		'port.designated': 'D',
		'table.caption': 'What each switch thinks: (root, distance) and its ports',
		'table.switch': 'Switch',
		'table.config': '(root, distance)',
		'table.via': 'Root port',
		'table.blocked': 'Blocked',
		start:
			'Every switch has a unique ID. Until it hears something better, every switch thinks it is the root itself, at distance 0.',
		send: 'Round {round}: every switch sends its configuration message (root, distance, itself) on every port for which it is designated. That is {count} messages.',
		'update.root':
			'{me} hears via {via} about a better root: {root}, {distance} hops away. The port to {via} becomes its root port.',
		'update.ports':
			'{me} checks per port whether its own message is better than what it heard there. Designated towards {designated}, blocked towards {blocked}.',
		stable:
			'Round {round}: no switch changed anything. The spanning tree is ready. Blocked ports: {blocked}. That leaves no loops. Only the root still creates messages; the others pass them on.'
	}
});
