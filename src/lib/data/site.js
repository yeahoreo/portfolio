export const siteConfig = {
	name: 'oreo',
	tagline: 'building clean, fast things for the web. placeholder intro you can swap anytime.',
	url: 'https://example.com',
	emailParts: ['hello', 'example.com'],
	discordHandle: 'yeahoreo',
	githubUrl: 'https://github.com/yeahoreo',
	nav: [
		{ label: 'about', href: '/about' },
		{ label: 'projects', href: '/projects' },
		{ label: 'contact', href: '/contact' }
	]
};

export const techGroups = [
	{ label: 'languages', items: ['js', 'ts', 'html', 'css', 'python'] },
	{ label: 'frameworks', items: ['sveltekit', 'vite', 'node'] },
	{ label: 'tools', items: ['git', 'cloudflare', 'figma', 'vscode'] }
];

export const swatches = [
	{ token: '--surface-0', label: 's-0', darkText: false, border: true },
	{ token: '--surface-1', label: 's-1', darkText: false },
	{ token: '--surface-2', label: 's-2', darkText: false },
	{ token: '--ink-muted', label: 'ink-3', darkText: true },
	{ token: '--ink-soft', label: 'ink-2', darkText: true },
	{ token: '--ink-base', label: 'ink-1', darkText: true },
	{ token: '--ink-strong', label: 'ink-0', darkText: true },
	{ token: '--accent-magenta', label: 'pink', darkText: true },
	{ token: '--accent-violet', label: 'violet', darkText: true },
	{ token: '--accent-cyan', label: 'cyan', darkText: true }
];

/**
 * Placeholder project records.
 * Drop real screenshots into static/ or src/lib/assets/ later and update each entry.
 */
export const projects = [
	{
		slug: 'project-alpha',
		title: 'project alpha',
		summary: 'short one-line summary for your first featured build',
		year: '2026',
		stack: ['sveltekit', 'css', 'cloudflare'],
		pattern: 'grid',
		accent: '--accent-cyan',
		liveUrl: 'https://example.com',
		repoUrl: 'https://github.com/yeahoreo',
		slides: [
			{ label: 'overview screen', caption: 'replace with desktop hero screenshot' },
			{ label: 'detail view', caption: 'replace with core feature screenshot' },
			{ label: 'mobile layout', caption: 'replace with responsive mobile capture' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'this is a placeholder case study so you can see the rhythm of the detail page without shipping unnecessary images or copied content.',
					'swap these entries inside src/lib/data/projects.js whenever your real project write-ups and screenshots are ready.'
				]
			},
			{
				heading: 'notes',
				paragraphs: [
					'each project keeps its title, one-line summary, links, placeholder slides, and structured prose sections in one place.'
				]
			}
		]
	},
	{
		slug: 'project-beta',
		title: 'project beta',
		summary: 'a clean slot ready for a tool, app, or experiment',
		year: '2026',
		stack: ['typescript', 'vite'],
		pattern: 'diagonal',
		accent: '--accent-violet',
		liveUrl: '',
		repoUrl: 'https://github.com/yeahoreo',
		slides: [
			{ label: 'workspace view', caption: 'replace with main app screenshot' },
			{ label: 'settings panel', caption: 'replace with secondary screenshot' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'use this section to describe the problem you wanted to solve, the tradeoffs you made, and what you learned while building it.'
				]
			}
		]
	},
	{
		slug: 'project-gamma',
		title: 'project gamma',
		summary: 'placeholder card for a design system or frontend piece',
		year: '2025',
		stack: ['html', 'css', 'javascript'],
		pattern: 'dots',
		accent: '--accent-magenta',
		liveUrl: 'https://example.com',
		repoUrl: '',
		slides: [
			{ label: 'component preview', caption: 'replace with ui preview image' },
			{ label: 'token sheet', caption: 'replace with design system screenshot' },
			{ label: 'interaction demo', caption: 'replace with animated preview later' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'when you are ready to add real media, put optimized images in src/lib/assets/ or static/ and render them in the carousel slide component.'
				]
			}
		]
	},
	{
		slug: 'project-delta',
		title: 'project delta',
		summary: 'another slot to preview the responsive multi-column grid',
		year: '2025',
		stack: ['cloudflare', 'workers'],
		pattern: 'cross',
		accent: '--accent-cyan',
		liveUrl: '',
		repoUrl: 'https://github.com/yeahoreo',
		slides: [
			{ label: 'architecture view', caption: 'replace with diagram or screenshot' },
			{ label: 'terminal output', caption: 'replace with cli capture' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'add or remove items from the projects array and the bracketed count on /projects updates automatically.'
				]
			}
		]
	},
	{
		slug: 'project-epsilon',
		title: 'project epsilon',
		summary: 'minimal placeholder entry you can rename or delete',
		year: '2025',
		stack: ['svelte', 'vanilla css'],
		pattern: 'rings',
		accent: '--accent-violet',
		liveUrl: '',
		repoUrl: 'https://github.com/yeahoreo',
		slides: [
			{ label: 'landing frame', caption: 'replace with real screenshot later' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'this layout intentionally avoids heavy dependencies so the initial site stays fast, readable, and easy to customize.'
				]
			}
		]
	},
	{
		slug: 'project-zeta',
		title: 'project zeta',
		summary: 'extra card filling out a balanced grid on wide screens',
		year: '2024',
		stack: ['python', 'api'],
		pattern: 'bars',
		accent: '--accent-magenta',
		liveUrl: '',
		repoUrl: 'https://github.com/yeahoreo',
		slides: [
			{ label: 'preview frame', caption: 'replace with screenshot or demo gif' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'duplicate any entry in src/lib/data/projects.js to create a new case study page automatically prerendered at build time.'
				]
			}
		]
	}
];

export function findProject(slug) {
	return projects.find((item) => item.slug === slug) ?? null;
}
