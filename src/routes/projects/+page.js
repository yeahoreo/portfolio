import { projects } from '$lib/data/site.js';

export function load() {
	return {
		projects,
		meta: {
			title: 'projects',
			description: 'selected builds and experiments.'
		}
	};
}
