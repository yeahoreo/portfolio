import { siteConfig } from '$lib/data/site.js';

export const prerender = true;

export function load() {
	return {
		meta: {
			title: '',
			description: siteConfig.tagline
		}
	};
}
