<script>
	import Glyph from '$lib/components/Glyph.svelte';
	import PlaceholderFrame from '$lib/components/PlaceholderFrame.svelte';

	let { data } = $props();
</script>

<main class="gallery">
	<h1>
		projects<span class="count" aria-label="{data.projects.length} projects">
			[{data.projects.length}]
		</span>
	</h1>

	<div class="grid">
		{#each data.projects as project (project.slug)}
			<a class="card reveal-link" href={`/projects/${project.slug}`}>
				<div class="thumb">
					<PlaceholderFrame pattern={project.pattern} accent={project.accent} />
				</div>
				<h2 class="reveal-title">{project.title}<Glyph glyph="->" /></h2>
				<p class="summary">{project.summary}</p>
			</a>
		{/each}
	</div>
</main>

<style>
	.gallery {
		width: 100%;
		padding: 0 var(--gutter-wide) 5rem;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(22rem, 1fr));
		gap: 2.25rem 2rem;
	}

	.card {
		display: block;
	}

	.thumb {
		position: relative;
		z-index: 1;
	}

	.thumb::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 2px solid var(--surface-2);
		opacity: 0;
		z-index: -1;
		transition:
			inset 0.14s ease,
			opacity 0.14s ease;
	}

	.card:hover .thumb::after,
	.card:focus-visible .thumb::after {
		inset: -0.45rem;
		opacity: 1;
	}

	h2 {
		font-size: 1.4rem;
		margin: 0.85rem 0 0.25rem;
		color: var(--ink-base);
	}

	.summary {
		margin: 0;
		font-size: 1rem;
		line-height: 1.5;
		color: var(--ink-soft);
	}

	@media (max-width: 850px) {
		.gallery {
			padding: 0 var(--gutter-narrow) 4rem;
		}

		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
