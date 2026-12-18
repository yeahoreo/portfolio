<script>
	let { glyph = '->' } = $props();

	const kind = $derived(
		glyph === '>' || glyph === 'chevron'
			? 'chevron'
			: glyph === '<-' || glyph === 'left'
				? 'left'
				: glyph === '/>' || glyph === 'up-right'
					? 'up-right'
					: 'right'
	);
</script>

<svg
	class="glyph"
	class:chevron={kind === 'chevron'}
	viewBox="0 0 16 16"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#if kind === 'chevron'}
		<path d="M5.5 3.5L10.5 8L5.5 12.5" />
	{:else if kind === 'left'}
		<path d="M13 8H3.5M7.5 4L3.5 8L7.5 12" />
	{:else if kind === 'up-right'}
		<path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" />
	{:else}
		<path d="M3 8H12.5M8.5 4L12.5 8L8.5 12" />
	{/if}
</svg>

<style>
	.glyph {
		display: inline-block;
		width: 0.9em;
		height: 0.9em;
		flex-shrink: 0;
		vertical-align: middle;
	}

	.glyph.chevron {
		width: 0.8em;
		height: 0.8em;
	}
</style>
