<script>
	import { siteConfig, projects } from '$lib/data/site.js';
	import CookieBackdrop from '$lib/components/CookieBackdrop.svelte';
	import SlashArrow from '$lib/components/SlashArrow.svelte';

	// one quiet line of context per destination, never invented numbers
	const notes = {
		'/about': 'who i am',
		'/projects': String(projects.length).padStart(2, '0'),
		'/contact': 'say hi'
	};
</script>

<CookieBackdrop />

<main class="hero">
	<div class="inner">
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

<style>
	.hero {
		position: relative;
		z-index: 1;
		flex: 1;
		display: flex;
		align-items: center;
		padding: 0 var(--gutter-wide) var(--header-height);
		min-height: calc(100vh - var(--header-height));
	}

	.inner {
		width: 100%;
		max-width: 31rem;
		margin-left: max(0px, calc((100% - 70rem) / 2));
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
	}
</style>
