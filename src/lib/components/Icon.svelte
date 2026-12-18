<script>
	let { name, size = '1em' } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	stroke-linecap="square"
	stroke-linejoin="miter"
	aria-hidden="true"
>
	{#if name === 'github'}
		<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
	{:else if name === 'mail'}
		<rect x="3" y="5" width="18" height="14" />
		<polyline points="3 7 12 13 21 7" />
	{:else if name === 'terminal'}
		<polyline points="4 17 10 11 4 5" />
		<line x1="12" y1="19" x2="20" y2="19" />
	{:else if name === 'copy'}
		<rect x="9" y="9" width="11" height="11" />
		<path d="M5 15H4V4h11v1" />
	{:else if name === 'check'}
		<polyline points="20 6 9 17 4 12" />
	{:else if name === 'globe'}
		<circle cx="12" cy="12" r="9" />
		<line x1="3" y1="12" x2="21" y2="12" />
		<ellipse cx="12" cy="12" rx="4" ry="9" />
	{/if}
</svg>

<style>
	svg {
		display: inline-block;
		flex-shrink: 0;
		vertical-align: middle;
	}
</style>
