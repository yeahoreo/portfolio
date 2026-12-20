export const siteConfig = {
	name: 'oreo',
	tagline: 'hey, i build clean interfaces, client sites, and small web experiments.',
	url: 'https://oreo-portfolio.syedsarimalisabri5.workers.dev',
	emailParts: ['yeahhoreo', 'gmail.com'],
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
	{ token: '--accent-cream', label: 'cream', darkText: true },
	{ token: '--accent-gold', label: 'gold', darkText: true },
	{ token: '--accent-sage', label: 'sage', darkText: true },
	{ token: '--accent-sky', label: 'sky', darkText: true },
	{ token: '--accent-clay', label: 'clay', darkText: true }
];

/**
 * Project entries.
 * Replace geometric PlaceholderFrame visuals with real screenshots whenever ready.
 */
// screenshots live in static/img and are named <slug>-1.jpg, <slug>-2.jpg ...
// (16:9, around 1600x900). a missing file just shows the placeholder.
const shot = (slug, n) => `/img/${slug}-${n}.jpg`;

export const projects = [
	{
		slug: 'akkas-collection',
		title: 'akkas collection',
		summary: 'editorial jewelry storefront with a full admin panel, built for a karachi shop',
		year: '2026',
		stack: ['html', 'css', 'js', 'supabase', 'vercel'],
		pattern: 'grid',
		accent: '--accent-gold',
		liveUrl: 'https://akkas-collection.vercel.app/',
		repoUrl: '',
		slides: [
			{ image: shot('akkas-collection', 1), label: 'hero & editorial landing', caption: 'rotating video and photo heroes in a champagne-gray and gold palette' },
			{ image: shot('akkas-collection', 2), label: 'collection catalog', caption: 'filterable rings, necklaces, earrings, bangles, bracelets & bridal sets' },
			{ image: shot('akkas-collection', 3), label: 'product page & sizing', caption: 'sticky detail panel with indian ring and bangle size picker' },
			{ image: shot('akkas-collection', 4), label: 'admin dashboard', caption: 'stock value, stock health, products, discounts and hero management' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'a storefront for akkas collection, a jewelry shop in north karachi open since 1984. the layout takes its cues from cartier: lots of air, fluid full-width scaling, a video hero, and product cards that only show add to cart on hover.',
					'instead of the usual black and gold, the palette is champagne gray and muted gold taken straight from the shop sign, with jost for ui, cormorant garamond for headings and cinzel for the wordmark.'
				]
			},
			{
				heading: 'what is on the site',
				items: [
					'six categories chosen by the client: rings, necklaces & chokers, earrings, bangles & kada, bracelets and bridal sets',
					'header search with a slide-down bar that reuses the collection grid',
					'product pages with an indian ring and bangle size picker, plus a size guide',
					'cart drawer that survives a refresh, and a prefilled whatsapp checkout (orders go to whatsapp, delivery within karachi)',
					'cartier-style motion: line-wipe nav hover, full-screen phone menu with slide animations, themed scrollbar and selection',
					'store and map page, services, faq, contact and a 404'
				]
			},
			{
				heading: 'admin panel',
				paragraphs: [
					'the shop can run its own catalog without touching code. the admin lives at /admin.html behind an email and password login.'
				],
				items: [
					'dashboard with stock value, a stock health ring, a trend line and quick actions',
					'products: add, edit, hide or remove pieces with images and stock',
					'discounts: the best running discount is applied automatically on the storefront',
					'hero tab: upload videos or pictures, shown at random without repeating the last one',
					'history with restore, so a bad edit can be undone'
				]
			},
			{
				heading: 'how it works',
				paragraphs: [
					'plain html, css and javascript with no framework or build step. the storefront reads products through a small data module, so the database only touches two lookup helpers. if supabase is unreachable it falls back to a built-in set of sample pieces.',
					'the backend is supabase: products, discounts, heroes, admins, an audit log and nightly stock snapshots, with row level security on every table and storage buckets for product images and hero media. only the public key ever ships to the browser.'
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
		accent: '--accent-sage',
		liveUrl: 'https://roamly-gamma-two.vercel.app',
		repoUrl: 'https://github.com/yeahoreo/roamly',
		slides: [
			{ image: shot('roamly', 1), label: 'full-bleed hero & plan picker', caption: 'dark-first layout with a visiting / traveling switch and destination backdrops' },
			{ image: shot('roamly', 2), label: 'destination detail view', caption: 'plans, coverage, compatible phones, faq and more-like-this tabs' },
			{ image: shot('roamly', 3), label: 'slim nav & mega dropdown', caption: 'frosted glass dropdown with a sliding pill and restrained motion blur' },
			{ image: shot('roamly', 4), label: 'settings', caption: 'themes, accent colors, brand gradient, motion and blur controls' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'roamly is a demo esim store for people visiting pakistan and people traveling out of it. it explores calm, apple-like product ui: dark by default with a light mode, flat neutral surfaces, and destination photography doing the visual work instead of neon gradients.',
					'no real esims are sold or activated. the point is layout clarity, fast browsing and thoughtful micro-interactions.'
				]
			},
			{
				heading: 'what is on the site',
				items: [
					'home hero with a crossfading backdrop and a visiting / traveling pill',
					'browse page and a detail page for every destination, from pakistan and the gulf to the uk, turkey, japan, the us and europe',
					'interactive plan picker with a best-value comparison table',
					'checkout, order and account screens (ui only for now)',
					'help, supported phones, about and legal pages',
					'seven themes, accent presets, a default sage-to-sand gradient, and motion and blur toggles in settings',
					'full-screen mobile menu and phone-first layouts'
				]
			},
			{
				heading: 'design & implementation',
				paragraphs: [
					'a zero-build html, css and js app with hash routing and six css tokens driving every theme. icons are thin and plain with no background boxes, depth comes from soft shadows instead of heavy borders, and text over photos gets a subtle shadow.',
					'the nav uses a thin underline on hover and progressive blur, and content swaps use a blur-slide rather than a generic fade. plan data is mocked in one file, ready to be swapped for a backend.'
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
		accent: '--accent-sky',
		liveUrl: '',
		repoUrl: '',
		slides: [
			{ image: shot('atmos', 1), label: 'forecast view', caption: 'apple weather-inspired layout with dimensional temperature type' },
			{ image: shot('atmos', 2), label: 'glass refraction study', caption: 'refining frosted and liquid glass surfaces on cards' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'a small weather dashboard built for fun, taking its design from ios weather and pushing it with glassmorphism. i also used the same prompt across several ai tools to compare how each one handled it.',
					'most of the ongoing work is about replacing generic frosted blur with cleaner glass refraction and subtle weather-reactive atmosphere: clouds, fog layers, rain on cards and a more dimensional main temperature readout.'
				]
			}
		]
	},
	{
		slug: 'oreos-cafe',
		title: "oreo's cafe",
		summary: 'my first website: an apple-style glass cafe with accounts, live orders and an admin workspace',
		year: '2025',
		stack: ['html', 'css', 'js', 'supabase', 'pwa', 'vercel'],
		pattern: 'dots',
		accent: '--accent-clay',
		liveUrl: 'https://oreos-cafe.vercel.app/',
		repoUrl: 'https://github.com/yeahoreo/oreos-cafe',
		slides: [
			{ image: shot('oreos-cafe', 1), label: 'menu & ordering flow', caption: 'photo cards, search popup, drink popups and a cart that flies in' },
			{ image: shot('oreos-cafe', 2), label: 'checkout & accounts', caption: 'three-step checkout, order history, stamp card and table reservations' },
			{ image: shot('oreos-cafe', 3), label: 'live order tracking', caption: 'placed, preparing, ready, fulfilled, updating in realtime' },
			{ image: shot('oreos-cafe', 4), label: 'admin workspace', caption: 'sales chart, orders, products, reservations and roles' }
		],
		sections: [
			{
				heading: 'overview',
				paragraphs: [
					'the first site i ever made, built from scratch to learn web development. it started as what if a cafe site looked like an apple app, and grew into real accounts, a proper checkout, live order tracking and an admin workspace to run the whole cafe.',
					'plain html, css and js with no frameworks and no build step. it later became the design and workflow reference for roamly.'
				]
			},
			{
				heading: 'the look',
				items: [
					'apple-style glass ui: frosted nav, blurred panels, springy animations and a nav pill with a sliding highlight',
					'six themes (paper, espresso, snow, midnight, forest, wine) plus accent colors, system mode and a text size slider',
					'performance mode that turns off blur and glass, and switches on by itself on low-end devices',
					'installable pwa that opens offline'
				]
			},
			{
				heading: 'ordering & accounts',
				items: [
					'menu stored in the database, so drinks can be added or removed without touching code',
					'search popup (ctrl k or /), favorites, and drink popups with sizes, add-ons and share links',
					'multi-step checkout for pickup or delivery; no card details are ever collected',
					'email and google login, order history, saved drinks, one-tap reorder, table reservations and a stamp card',
					'live order tracking straight from the database, with no fake timers'
				]
			},
			{
				heading: 'admin workspace',
				paragraphs: [
					'a separate staff-only login that checks your role. admins get an overview with a weekly sales chart and low-stock watch, and can manage orders, products, reservations and who else is an admin. status changes show up on the customer screen instantly.'
				]
			},
			{
				heading: 'how it works',
				paragraphs: [
					'supabase handles the database, auth and realtime. orders are created by a place_order database function that looks up real prices, adds the delivery fee, checks stock and saves the order, so prices cannot be faked from the browser console.',
					'row level security is on for every table: customers only see their own data, only admins can edit products and statuses, and nobody can change their own role. login uses the pkce flow so it does not clash with hash routing.'
				]
			}
		]
	}
];

export function findProject(slug) {
	return projects.find((item) => item.slug === slug) ?? null;
}

// the about page text. lowercase on purpose, edit freely.
export const about = {
	intro:
		'hey, i am oreo. i build clean web interfaces, client storefronts and small ui experiments, with a thing for sharp typography, restrained motion and fast static sites.',
	space: [
		'i have liked space since i was a kid. black holes, neutron stars, quasi-stars, j1407b, hours of what if videos.',
		'this whole site is that in a browser: you drift around, the projects are planets, and a few things are hidden out in the dark.'
	]
};
