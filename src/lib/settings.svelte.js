// visitor preferences, kept in their browser
const KEY = 'oreo-settings';
const DEFAULTS = { sound: false, volume: 0.5, perf: 'auto', ship: true, comets: true, nebula: true, calm: false };

export const settings = $state({ ...DEFAULTS });

export function loadSettings() {
	try {
		Object.assign(settings, JSON.parse(localStorage.getItem(KEY) ?? '{}'));
	} catch {
		// private browsing: defaults
	}
}

export function saveSettings() {
	try {
		localStorage.setItem(KEY, JSON.stringify(settings));
	} catch {
		// nothing to do
	}
}
