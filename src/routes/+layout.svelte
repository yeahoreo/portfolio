<script>
	import '@fontsource-variable/space-grotesk';
	import '@fontsource/space-mono/400.css';
	import '@fontsource/space-mono/400-italic.css';
	import '../app.css';

	import { page } from '$app/state';
	import { beforeNavigate, afterNavigate, onNavigate } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { siteConfig } from '$lib/data/site.js';
	import BrandMark from '$lib/components/BrandMark.svelte';
	import SlashArrow from '$lib/components/SlashArrow.svelte';
	import MetaHead from '$lib/components/MetaHead.svelte';
	import SpaceBackdrop from '$lib/components/SpaceBackdrop.svelte';
	import ShipCursor from '$lib/components/ShipCursor.svelte';
	import { sky } from '$lib/sky.svelte.js';

	let { children } = $props();

	let currentPath = $state(page.url.pathname);
	let previousPath = $state('');

	beforeNavigate((nav) => {
		if (nav.to?.url.pathname) {
			previousPath = currentPath;
			currentPath = nav.to.url.pathname;
		}
	});

	// a planet landing covers the screen in its colour; once the new page is there it melts away
	// moving between pages: a black hole opens, the page swaps behind it, it closes again
	let hole = $state(false);

	onNavigate((nav) => {
		if (!nav.to || nav.to.url.pathname === nav.from?.url.pathname) return;
		if (prefersReducedMotion.current || sky.flood || sky.landing) return;
		hole = true;
		setTimeout(() => (hole = false), 3000); // never leave it stuck
		return new Promise((resolve) => setTimeout(resolve, 430));
	});

	afterNavigate(() => {
		if (sky.flood) setTimeout(() => (sky.flood = null), 180);
		if (hole) setTimeout(() => (hole = false), 140);
	});

	const isHome = $derived(page.url.pathname === '/');

	function sectionIndex(pathname) {
		const root = '/' + pathname.replace(/^\/|\/$/g, '').split('/')[0];
		return siteConfig.nav.findIndex((item) => item.href === root);
	}

	function pathDepth(pathname) {
		const clean = pathname.replace(/\/$/, '');
		if (!clean || clean === '/') return 0;
		return clean.split('/').filter(Boolean).length;
	}

	function spatialFly(pathname, outgoing) {
		if (prefersReducedMotion.current) {
			return { duration: 120, x: 0, y: 0 };
		}

		const currIdx = sectionIndex(pathname);
		const prevIdx = sectionIndex(previousPath);
		let dx = currIdx !== -1 && prevIdx !== -1 ? currIdx - prevIdx : 0;
		let dy = pathDepth(pathname) - pathDepth(previousPath);

		if (outgoing) {
			dx *= -1;
			dy *= -1;
		}

		return {
			duration: 160,
			delay: outgoing ? 0 : 40,
			x: `${dx * 16}vh`,
			y: `${dy * 12}vh`
		};
	}
</script>

<MetaHead
	title={page.error ? String(page.status) : page.data.meta?.title}
	description={page.error ? page.error.message : page.data.meta?.description}
/>

<div class="sky" aria-hidden="true"><SpaceBackdrop zoom={sky.zoom} /></div>
<ShipCursor />
<div class="hole" class:on={hole} aria-hidden="true"></div>
<div class="flood" class:on={!!sky.flood} style:--c={sky.flood ?? 'transparent'} aria-hidden="true"></div>

<header class:hidden-home={isHome} inert={isHome}>
	<a class="brand" href="/" aria-label="home">
		<span class="mark-box"><BrandMark /></span>
		<span class="brand-name">{siteConfig.name}</span>
	</a>

	<nav aria-label="primary">
		{#each siteConfig.nav as item (item.href)}
			<a
				class="slash-link"
				href={item.href}
				aria-current={page.url.pathname.startsWith(item.href) ? 'page' : undefined}
			>
				<span class="slash-slot"><SlashArrow /></span>{item.label}
			</a>
		{/each}
	</nav>
</header>

<div class="stage">
	{#key page.url.pathname}
		<div
			class="view"
			in:fly={spatialFly(page.url.pathname, false)}
			out:fly={spatialFly(page.url.pathname, true)}
		>
			{@render children()}
		</div>
	{/key}
</div>

<style>
	.hole {
		--r: 0px;
		position: fixed;
		inset: 0;
		z-index: 65;
		pointer-events: none;
		background: radial-gradient(
			circle at 50% 50%,
			var(--surface-0) calc(var(--r) - 3px),
			var(--ink-soft) calc(var(--r) - 3px) var(--r),
			transparent calc(var(--r) + 0.5px)
		);
		transition: --r 0.6s cubic-bezier(0.5, 0, 0.3, 1);
	}

	.hole.on {
		--r: 85vmax;
		transition: --r 0.43s cubic-bezier(0.6, 0, 0.9, 0.4);
	}

	.flood {
		position: fixed;
		inset: 0;
		z-index: 70;
		background: var(--c);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.9s ease 0.05s;
	}

	.flood.on {
		opacity: 1;
		transition: opacity 0.4s ease;
	}

	.sky {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}

	header {
		height: var(--header-height);
		padding: 0 var(--gutter-wide);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
		flex-shrink: 0;
		transition:
			transform 0.18s ease,
			opacity 0.18s ease;
	}

	header.hidden-home {
		transform: translateY(-75%);
		opacity: 0;
		pointer-events: none;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
	}

	.mark-box {
		width: 1.9rem;
		height: 1.9rem;
		display: flex;
	}

	.brand-name {
		font-family: var(--font-mono);
		font-size: 1.35rem;
		color: var(--ink-strong);
		letter-spacing: -0.02em;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 2.25rem;
	}

	nav a {
		font-size: 1.3rem;
		color: var(--ink-base);
	}

	.stage {
		flex: 1;
		display: grid;
		min-width: 0;
	}

	.view {
		grid-area: 1 / 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	@media (max-width: 960px) {
		header {
			padding: 0 var(--gutter-narrow);
		}

		nav {
			gap: 1.4rem;
		}
	}

	@media (max-width: 640px) {
		nav a {
			font-size: 1.1rem;
		}

		nav {
			gap: 1rem;
		}
	}
</style>
