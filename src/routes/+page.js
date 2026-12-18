import { siteConfig } from '$lib/data/site.js';

export function load() {
	return {
		meta: {
			title: '',
			description: siteConfig.tagline
		}
	};
}
