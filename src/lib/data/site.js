export const siteConfig = {
	name: 'oreo',
	tagline: 'hey, i build clean interfaces, client sites, and small web experiments.',
	url: 'https://oreo-portfolio.syedsarimalisabri5.workers.dev',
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
	{ label: 'languages', items: ['html', 'css', 'js', 'ts', 'python'] },
	{ label: 'frameworks', items: ['sveltekit', 'vite', 'supabase'] },
	{ label: 'tools', items: ['git', 'cloudflare', 'vercel', 'figma', 'vscode'] }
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
 * Project entries.
 * Replace geometric PlaceholderFrame visuals with real screenshots whenever ready.
 */
export const projects = [
	{
		slug: 'akkas-collection',
		title: 'akkas collection',
		summary: 'editorial jewelry storefront built for a client',
		year: '2026',
		stack: ['html', 'css', 'js', 'vercel'],
		pattern: 'grid',
		accent: '--accent-cyan',
		liveUrl: '',
		repoUrl: '',
		slides: [
			{ label: 'hero & editorial landing', caption: 'video hero with champagne-gray and gold palette' },
			{ label: 'collection catalog', caption: 'filterable rings, necklaces, earrings, bangles, bracelets & bridal' },
			{ label: 'product page & sizing', caption: 'sticky detail panel with indian ring and bangle size picker' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'a client storefront for akkas collection, a jewelry shop established in 1984. designed with a restrained cartier-inspired editorial layout rather than heavy e-commerce clutter.',
					'instead of the usual black-and-gold pairing, the palette pulls champagne gray and muted gold tones straight from the shop signage, paired with jost for ui, cormorant garamond for headings, and cinzel for the wordmark.'
				]
			},
			{
				heading: 'architecture',
				paragraphs: [
					'built with plain html, css, and javascript with zero framework overhead. catalog data, store settings, and categories live in a single data module so moving to a database later only requires swapping two lookup helpers.',
					'includes shared header/footer/cart drawer rendering, fluid viewport-based typography scaling, a localstorage shopping bag, and a prefilled whatsapp checkout flow tailored to the client.'
				]
			}
		]
	},
	{
		slug: 'roamly',
		title: 'roamly',
		summary: 'demo esim storefront for pakistan and international travel',
		year: '2026',
		stack: ['html', 'css', 'js', 'vercel'],
		pattern: 'diagonal',
		accent: '--accent-violet',
		liveUrl: 'https://roamly-esim.vercel.app',
		repoUrl: 'https://github.com/yeahoreo/roamly',
		slides: [
			{ label: 'full-bleed hero & plan picker', caption: 'dark-first layout with destination-reactive backdrop' },
			{ label: 'destination detail view', caption: 'plans, coverage, compatible phones, and faq tabs' },
			{ label: 'slim nav & mega dropdown', caption: 'frosted glass dropdown with restrained motion blur' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'roamly is a demo esim store focused on visiting pakistan and traveling abroad. it explores clean, calm product ui with dark mode as default, a dedicated light mode toggle, and flat neutral surfaces driven by destination photography rather than neon gradients.',
					'no real esims are sold or activated; the focus is on layout clarity, fast browsing, and thoughtful micro-interactions.'
				]
			},
			{
				heading: 'design & implementation',
				paragraphs: [
					'built as a zero-build html/css/js app with hash routing across home, browse, destination detail, checkout/order ui, settings, help, and legal pages.',
					'key ui details include thin plain icons without background boxes, depth via subtle drop shadows instead of heavy borders, an interactive plan picker and best-value comparison table, and a full-screen mobile navigation menu.'
				]
			}
		]
	},
	{
		slug: 'atmos',
		title: 'atmos',
		summary: 'weather app experiment exploring liquid glass and ambient effects',
		year: '2026',
		stack: ['react', 'css', 'ui experiment'],
		pattern: 'rings',
		accent: '--accent-cyan',
		liveUrl: '',
		repoUrl: '',
		slides: [
			{ label: 'forecast view', caption: 'apple weather-inspired layout with dimensional temperature type' },
			{ label: 'glass refraction study', caption: 'refining frosted and liquid glass surfaces on cards' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'a small weather web app built for fun, inspired by apple weather mixed with my own visual experiments.',
					'most of the ongoing work focuses on replacing generic frosted blur with cleaner glass refraction and subtle weather-reactive atmosphere—clouds, fog layers, rain on cards, and a more dimensional main temperature readout.'
				]
			}
		]
	},
	{
		slug: 'oreos-cafe',
		title: "oreo's cafe",
		summary: 'cafe ordering site with frosted menus and supabase backend',
		year: '2025',
		stack: ['html', 'css', 'js', 'supabase'],
		pattern: 'dots',
		accent: '--accent-magenta',
		liveUrl: '',
		repoUrl: 'https://github.com/yeahoreo/oreos-cafe',
		slides: [
			{ label: 'menu & ordering flow', caption: 'inter typography, simple icons, and frosted tinted menus' },
			{ label: 'backend orders', caption: 'supabase-powered ordering reference used across newer builds' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'a clean cafe website built around inter typography, plain thin icons, and frosted glass menu panels with subtle backdrop blur.',
					'backed by supabase for ordering, it also served as the design and workflow reference for roamly.'
				]
			}
		]
	}
];

export function findProject(slug) {
	return projects.find((item) => item.slug === slug) ?? null;
}
