<script>
	import { siteConfig, projects } from '$lib/data/site.js';
	import Glyph from '$lib/components/Glyph.svelte';
	import SlashArrow from '$lib/components/SlashArrow.svelte';
	import SolarSystem from '$lib/components/SolarSystem.svelte';

	// the planets start small on the cookie rings; hovering one for a moment (or clicking)
	// opens the whole system, Esc or back closes it
	let explore = $state(false);

	// one quiet line of context per destination, never invented numbers
	const notes = {
		'/about': 'who i am',
		'/projects': String(projects.length).padStart(2, '0'),
		'/contact': 'say hi'
	};
</script>

<svelte:window onkeydown={(ev) => ev.key === 'Escape' && (explore = false)} />

<SolarSystem {projects} {explore} fill onexplore={() => (explore = true)} />

<main class="hero">
	<div class="inner" class:away={explore} inert={explore}>
		<h1>{siteConfig.name}</h1>
		<p class="tagline">{siteConfig.tagline}</p>

		<nav aria-label="sections">
			{#each siteConfig.nav as item, i (item.href)}
				<a class="slash-link row" href={item.href} style:--i={i}>
					<span class="slash-slot"><SlashArrow /></span>
					<span class="label">{item.label}</span>
					<span class="note">{notes[item.href] ?? ''}</span>
				</a>
			{/each}
		</nav>
	</div>
</main>

<button class="back" class:on={explore} inert={!explore} onclick={() => (explore = false)}>
	<Glyph glyph="<-" /> back
</button>
<p class="hint" class:on={explore}>hover a planet, click to open it</p>

<style>
	.hero {
		position: relative;
		z-index: 1;
		flex: 1;
		display: flex;
		align-items: center;
		padding: 0 var(--gutter-wide) var(--header-height);
		min-height: calc(100vh - var(--header-height));
		pointer-events: none; /* let the planets behind be reachable */
	}

	.inner {
		width: 100%;
		max-width: 31rem;
		margin-left: max(0px, calc((100% - 70rem) / 2));
		pointer-events: auto;
		transition:
			opacity 0.6s ease,
			translate 0.8s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.inner.away {
		opacity: 0;
		translate: -3rem 0;
		pointer-events: none;
	}

	h1 {
		margin: 0;
		font-size: clamp(5.5rem, 13vw, 10rem);
		font-weight: 400;
		line-height: 0.9;
		letter-spacing: -0.06em;
		animation: rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.tagline {
		max-width: 26rem;
		margin: 1.75rem 0 2.75rem;
		font-size: 1.15rem;
		line-height: 1.6;
		color: var(--ink-soft);
		animation: rise 0.8s 0.1s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	nav {
		display: flex;
		flex-direction: column;
	}

	.row {
		display: flex;
		align-items: center;
		padding: 1.05rem 0;
		border-top: 1px solid var(--surface-2);
		font-size: 1.5rem;
		color: var(--ink-base);
		animation: rise 0.7s calc(0.2s + var(--i) * 0.07s) cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.row:last-child {
		border-bottom: 1px solid var(--surface-2);
	}

	.note {
		margin-left: auto;
		font-size: 0.95rem;
		color: var(--ink-muted);
		transition: color 0.4s ease;
	}

	.row:hover .note,
	.row:focus-visible .note {
		color: var(--ink-soft);
	}

	.back,
	.hint {
		position: fixed;
		z-index: 2;
		font-family: var(--font-mono);
		opacity: 0;
		transition:
			opacity 0.5s ease,
			translate 0.7s cubic-bezier(0.22, 1, 0.36, 1),
			color 0.3s ease;
	}

	.back {
		top: 1.75rem;
		left: var(--gutter-wide);
		display: flex;
		align-items: center;
		gap: 0.5em;
		font-size: 1.05rem;
		color: var(--ink-soft);
		translate: -0.75rem 0;
	}

	.back:hover,
	.back:focus-visible {
		color: var(--ink-strong);
	}

	.back:focus-visible {
		outline: 1px solid var(--ink-muted);
		outline-offset: 0.35em;
	}

	.hint {
		bottom: 1.75rem;
		left: 50%;
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-muted);
		translate: -50% 0.5rem;
		pointer-events: none;
	}

	.back.on {
		opacity: 1;
		translate: 0 0;
		transition-delay: 0.5s;
	}

	.hint.on {
		opacity: 1;
		translate: -50% 0;
		transition-delay: 0.9s;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(0.9rem);
		}
	}

	@media (max-width: 960px) {
		.hero {
			padding: 0 var(--gutter-narrow) var(--header-height);
		}

		.inner {
			margin-left: 0;
		}

		.back {
			left: var(--gutter-narrow);
		}
	}
</style>
