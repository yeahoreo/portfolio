import { error } from '@sveltejs/kit';
import { findProject, projects } from '$lib/data/site.js';

export function entries() {
	return projects.map((project) => ({ slug: project.slug }));
}

export function load({ params }) {
	const project = findProject(params.slug);
	if (!project) {
		error(404, 'project not found');
	}

	return {
		project,
		meta: {
			title: project.title,
			description: project.summary
		}
	};
}
