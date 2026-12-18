<script>
	import { siteConfig } from '$lib/data/site.js';
	import BrandMark from '$lib/components/BrandMark.svelte';
	import ContourCanvas from '$lib/components/ContourCanvas.svelte';
	import Glyph from '$lib/components/Glyph.svelte';
</script>

<ContourCanvas />

<main class="hero">
	<div class="inner">
		<div class="title-row">
			<h1>{siteConfig.name}</h1>
			<div class="hero-mark">
				<BrandMark animated={true} />
			</div>
		</div>

		<p class="tagline">{siteConfig.tagline}</p>

		<nav aria-label="sections">
			{#each siteConfig.nav as item (item.href)}
				<a class="slash-link" href={item.href}>
					<span class="slash-slot" aria-hidden="true">
						<span class="slash-prefix">/</span>
						<span class="hover-glyph"><Glyph glyph=">" /></span>
					</span>{item.label}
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
		justify-content: center;
		padding: 0 var(--gutter-narrow) var(--header-height);
		min-height: calc(100vh - var(--header-height));
	}

	.inner {
		max-width: 44rem;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 1.5rem;
	}

	h1 {
		margin: 0;
		font-size: 3.1rem;
	}

	.hero-mark {
		width: 3.25rem;
		height: 3.25rem;
		flex-shrink: 0;
	}

	.tagline {
		font-size: 1.2rem;
		color: var(--ink-base);
		margin: 1rem 0 1.75rem;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem 2.25rem;
	}

	nav a {
		font-size: 1.45rem;
		color: var(--ink-base);
	}

	@media (max-width: 640px) {
		.title-row {
			flex-direction: column-reverse;
			align-items: flex-start;
			gap: 0.75rem;
		}

		nav {
			flex-direction: column;
			gap: 0.9rem;
		}
	}
</style>
