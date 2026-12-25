<script>
	import '@fontsource-variable/space-grotesk';
	import '@fontsource/space-mono/400.css';
	import '@fontsource/space-mono/400-italic.css';
	import '../app.css';

	import { page } from '$app/state';
	import { beforeNavigate, afterNavigate } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { siteConfig } from '$lib/data/site.js';
	import BrandMark from '$lib/components/BrandMark.svelte';
	import SlashArrow from '$lib/components/SlashArrow.svelte';
	import MetaHead from '$lib/components/MetaHead.svelte';
	import SpaceBackdrop from '$lib/components/SpaceBackdrop.svelte';
	import ShipCursor from '$lib/components/ShipCursor.svelte';
	import Intro from '$lib/components/Intro.svelte';
	import { sky } from '$lib/sky.svelte.js';
	import { settings, loadSettings, saveSettings } from '$lib/settings.svelte.js';
	import { setSound, wake } from '$lib/audio.js';
	import { onMount } from 'svelte';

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
	// ...and the page arrives as if you came out the other side of the surface: it starts a
	// little too close and soft, then settles
	let arriving = $state(false);
	afterNavigate(() => {
		if (sky.flood) {
			arriving = true;
			setTimeout(() => (arriving = false), 900);
			setTimeout(() => (sky.flood = null), 120);
		}
	});

	onMount(() => {
		loadSettings();
		setSound(settings.sound, settings.volume);
		window.addEventListener('pointerdown', wake);
		return () => window.removeEventListener('pointerdown', wake);
	});

	// performance mode and calm mode apply to everything at once
	$effect(() => {
		if (settings.perf === 'low') sky.lite = true;
		else if (settings.perf === 'high') sky.lite = false;
		document.documentElement.classList.toggle('lite', sky.lite || settings.calm);
	});

	function toggleSound() {
		settings.sound = !settings.sound;
		setSound(settings.sound, settings.volume);
		saveSettings();
	}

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
		if (sky.flood) return { duration: 0 }; // a landing has its own arrival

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
<Intro />
<div class="flood" class:on={!!sky.flood} style:--c={sky.flood ?? 'transparent'} aria-hidden="true"></div>

<div class="tools">
	<button type="button" onclick={toggleSound} aria-pressed={settings.sound} aria-label={settings.sound ? 'mute sound' : 'turn sound on'}>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" />
			{#if settings.sound}
				<path d="M15.5 9.5a3.8 3.8 0 0 1 0 5M18 7a7.4 7.4 0 0 1 0 10" />
			{:else}
				<path d="M16 9.5l5 5M21 9.5l-5 5" />
			{/if}
		</svg>
	</button>
	<a href="/settings" aria-label="settings" aria-current={page.url.pathname.startsWith('/settings') ? 'page' : undefined}>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
			<circle cx="15" cy="7" r="2" />
			<circle cx="9" cy="17" r="2" />
		</svg>
	</a>
</div>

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
			class:arrive={arriving}
			in:fly={spatialFly(page.url.pathname, false)}
			out:fly={spatialFly(page.url.pathname, true)}
		>
			{@render children()}
		</div>
	{/key}
</div>

<style>
	/* sound and settings: always reachable, top right */
	.tools {
		position: fixed;
		top: calc(env(safe-area-inset-top, 0px) + 1.45rem);
		right: 1.25rem;
		z-index: 50;
		display: flex;
		gap: 0.25rem;
	}

	.tools button,
	.tools a {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		color: var(--ink-soft);
		transition:
			color 0.3s ease,
			scale 0.3s cubic-bezier(0.3, 1.4, 0.5, 1);
	}

	.tools button:hover,
	.tools a:hover,
	.tools a[aria-current='page'] {
		color: var(--ink-strong);
		scale: 1.1;
	}

	.tools svg {
		width: 1.2rem;
		height: 1.2rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	header {
		padding-right: 6.75rem !important;
	}

	@media (max-width: 640px) {
		.tools {
			top: auto;
			bottom: calc(env(safe-area-inset-bottom, 0px) + 0.6rem);
			right: 50%;
			translate: 50% 0;
		}

		header {
			padding-right: var(--gutter-narrow) !important;
		}
	}

	.flood {
		position: fixed;
		inset: 0;
		z-index: 70;
		background: var(--c);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.7s ease 0.05s;
	}

	.flood.on {
		opacity: 1;
		transition: opacity 0.26s ease;
	}

	.view.arrive {
		animation: arrive 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes arrive {
		from {
			opacity: 0;
			scale: 1.16;
			filter: blur(14px);
		}
		40% {
			opacity: 1;
		}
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
