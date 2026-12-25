// visitor preferences, kept in their browser
const KEY = 'oreo-settings';
const DEFAULTS = { sound: false, volume: 0.5, perf: 'auto', ship: true, comets: true, nebula: true, calm: false, seenIntro: false };

export const settings = $state({ ...DEFAULTS });

export const status = $state({ loaded: false }); // saved preferences have been read

export function loadSettings() {
	try {
		Object.assign(settings, JSON.parse(localStorage.getItem(KEY) ?? '{}'));
	} catch {
		// private browsing: defaults
	}
	status.loaded = true;
}

export function saveSettings() {
	try {
		localStorage.setItem(KEY, JSON.stringify(settings));
	} catch {
		// nothing to do
	}
}
