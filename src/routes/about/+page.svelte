<script>
	import { siteConfig, techGroups, swatches } from '$lib/data/site.js';
	import Glyph from '$lib/components/Glyph.svelte';
	import Icon from '$lib/components/Icon.svelte';
</script>

<main class="column">
	<h1>about</h1>

	<p>
		hey, i'm {siteConfig.name}. i like building clean web interfaces, client storefronts, and
		small ui experiments—focused on sharp typography, restrained motion, and fast static sites.
	</p>

	<h2>links</h2>
	<ul class="link-list">
		<li>
			<a class="ext-link mono" href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
				<Icon name="github" size="1.05em" />
				<span>github</span>
				<Glyph glyph="/>" />
			</a>
		</li>
		<li>
			<a class="ext-link mono" href="/contact">
				<Icon name="mail" size="1.05em" />
				<span>contact</span>
				<Glyph glyph="/>" />
			</a>
		</li>
		<li>
			<a class="ext-link mono" href="/projects">
				<Icon name="terminal" size="1.05em" />
				<span>projects</span>
				<Glyph glyph="/>" />
			</a>
		</li>
	</ul>

	<h2>tech</h2>
	{#each techGroups as group (group.label)}
		<div class="info-row">
			<span class="label">{group.label}</span>
			<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
			<span>
				{#each group.items as item, idx (item)}
					{item}{#if idx < group.items.length - 1}&nbsp;<span class="muted">/</span>&nbsp;{/if}
				{/each}
			</span>
		</div>
	{/each}

	<h2>colophon</h2>
	<div class="stack-links">
		<a class="ext-link mono" href="https://github.com/yeahoreo/portfolio" target="_blank" rel="noreferrer">
			<span>source repo</span>
			<Glyph glyph="/>" />
		</a>
	</div>
	<div class="info-row">
		<span class="label">stack</span>
		<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
		<span>sveltekit <span class="muted">/</span> vite <span class="muted">/</span> cloudflare workers</span>
	</div>
	<div class="info-row">
		<span class="label">fonts</span>
		<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
		<span>
			instrument serif <span class="muted">/</span> space mono <span class="muted">/</span>
			<span class="sans-sample">space grotesk</span>
		</span>
	</div>

	<div class="swatches" role="list" aria-label="color palette tokens">
		{#each swatches as swatch (swatch.token)}
			<div
				class="swatch"
				class:dark-text={swatch.darkText}
				class:bordered={swatch.border}
				role="listitem"
				style:background={`var(${swatch.token})`}
			>
				{swatch.label}
			</div>
		{/each}
	</div>

	<h2>extras</h2>
	<p class="muted">
		optional section for friends, 88x31 buttons, a webring, or a contribution graph once you want
		to plug those in.
	</p>
</main>

<style>
	.column {
		width: 100%;
		max-width: var(--reading-width);
		margin: 0 auto 8rem;
		padding: 0 var(--gutter-narrow);
	}

	.link-list {
		list-style: none;
		padding: 0;
		margin: 0.75rem 0 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.link-list li {
		margin: 0;
	}

	.link-list a,
	.stack-links a {
		font-size: 1.2rem;
	}

	.info-row {
		font-family: var(--font-mono);
		font-size: 1.1rem;
		margin: 0.55rem 0;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.45rem 0.65rem;
	}

	.row-arrow {
		display: inline-flex;
		align-items: center;
	}

	.label {
		color: var(--ink-strong);
	}

	.stack-links {
		margin-bottom: 0.6rem;
	}

	.sans-sample {
		font-family: var(--font-sans);
	}

	.swatches {
		display: flex;
		flex-wrap: wrap;
		margin-top: 1.25rem;
	}

	.swatch {
		font-family: var(--font-mono);
		font-size: 0.95rem;
		padding: 0.25rem 0.55rem;
		min-width: 4.9rem;
		text-align: center;
		color: var(--ink-strong);
	}

	.swatch.dark-text {
		color: var(--surface-0);
	}

	.swatch.bordered {
		box-shadow: inset 0 0 0 2px var(--surface-2);
	}
</style>
