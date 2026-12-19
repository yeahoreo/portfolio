<script>
	import { onMount } from 'svelte';

	let { pattern = 'grid', accent = '--accent-cream', label = '', sublabel = '', image = '' } = $props();

	// the screenshot is added in the browser only, so the build never tries to crawl a file that is not there yet
	let mounted = $state(false);
	onMount(() => (mounted = true));
</script>

<div class="frame" style:--frame-accent={`var(${accent})`}>
	<svg class="art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
		{#if pattern === 'grid'}
			{#each [36, 72, 108, 144] as y (y)}
				<line x1="0" y1={y} x2="320" y2={y} stroke="var(--surface-2)" stroke-width="1" />
			{/each}
			{#each [64, 128, 192, 256] as x (x)}
				<line x1={x} y1="0" x2={x} y2="180" stroke="var(--surface-2)" stroke-width="1" />
			{/each}
			<rect x="64" y="36" width="128" height="72" stroke="var(--frame-accent)" stroke-width="1.5" fill="none" />
			<rect x="192" y="108" width="64" height="36" fill="var(--frame-accent)" opacity="0.2" />
		{:else if pattern === 'diagonal'}
			{#each [-120, -60, 0, 60, 120, 180, 240, 300] as x (x)}
				<line x1={x} y1="180" x2={x + 180} y2="0" stroke="var(--surface-2)" stroke-width="1" />
			{/each}
			<line x1="40" y1="150" x2="280" y2="30" stroke="var(--frame-accent)" stroke-width="2" />
			<circle cx="160" cy="90" r="18" stroke="var(--frame-accent)" stroke-width="1.5" fill="var(--surface-1)" />
		{:else if pattern === 'dots'}
			{#each [30, 60, 90, 120, 150] as y (y)}
				{#each [40, 80, 120, 160, 200, 240, 280] as x (x)}
					<circle
						cx={x}
						cy={y}
						r={x === 160 && y === 90 ? 6 : 2}
						fill={x === 160 && y === 90 ? 'var(--frame-accent)' : 'var(--ink-muted)'}
					/>
				{/each}
			{/each}
		{:else if pattern === 'cross'}
			<line x1="160" y1="0" x2="160" y2="180" stroke="var(--surface-2)" stroke-width="1" />
			<line x1="0" y1="90" x2="320" y2="90" stroke="var(--surface-2)" stroke-width="1" />
			<rect x="115" y="45" width="90" height="90" stroke="var(--frame-accent)" stroke-width="1.5" fill="none" />
			<rect x="142" y="72" width="36" height="36" fill="var(--frame-accent)" opacity="0.22" />
		{:else if pattern === 'rings'}
			{#each [26, 48, 70, 92] as r (r)}
				<circle
					cx="160"
					cy="90"
					{r}
					stroke={r === 48 ? 'var(--frame-accent)' : 'var(--surface-2)'}
					stroke-width={r === 48 ? 1.5 : 1}
					fill="none"
				/>
			{/each}
		{:else}
			{#each [0, 1, 2, 3, 4, 5] as i (i)}
				<rect
					x={44 + i * 40}
					y={135 - (i % 3 + 1) * 28}
					width="24"
					height={(i % 3 + 1) * 28}
					fill={i === 3 ? 'var(--frame-accent)' : 'var(--surface-2)'}
					opacity={i === 3 ? 0.55 : 0.85}
				/>
			{/each}
		{/if}
	</svg>
	{#if image && mounted}
		<!-- a real screenshot sits over the placeholder; if the file is missing it removes itself -->
		<img class="shot" src={image} alt={label} loading="lazy" onerror={(ev) => ev.currentTarget.remove()} />
	{/if}

	{#if label}
		<div class="overlay">
			<span class="label">{label}</span>
			{#if sublabel}
				<span class="sublabel">{sublabel}</span>
			{/if}
		</div>
	{/if}
</div>

<style>
	.shot {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.frame {
		position: relative;
		width: 100%;
		aspect-ratio: var(--frame-ratio, 16 / 9);
		background: color-mix(in srgb, var(--frame-accent) 7%, var(--surface-1));
		border: 1px solid color-mix(in srgb, var(--frame-accent) 16%, var(--surface-2));
		overflow: hidden;
	}

	.art {
		display: block;
		width: 100%;
		height: 100%;
	}

	.overlay {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		flex-direction: column;
		padding: 0.75rem 1.25rem 0.9rem;
		background: color-mix(in srgb, var(--surface-0) 78%, transparent);
	}

	.label {
		font-family: var(--font-mono);
		font-size: 0.95rem;
		color: var(--ink-strong);
	}

	.sublabel {
		font-size: 0.875rem;
		color: var(--ink-soft);
	}
</style>
