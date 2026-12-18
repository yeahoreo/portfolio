<script>
	import { onMount } from 'svelte';
	import Glyph from '$lib/components/Glyph.svelte';

	let { projects = [] } = $props();

	const RATIO = 0.52; // orbit height / width, a gentle tilt
	const SIZES = [30, 36, 32, 26];
	const RADII = [0.36, 0.54, 0.73, 0.92];
	const PERIODS = [70, 96, 128, 170]; // seconds per lap
	const START = [-0.9, 2.5, 0.35, 4.1];

	let W = $state(0);
	let H = $state(0);
	let cardH = $state(150);
	let angles = $state(projects.map((_, i) => START[i % START.length]));
	let active = $state(-1);
	let lastShown = $state(0);

	const reach = $derived(Math.max(120, Math.min(W / 2 - 70, (H / 2 - 56) / RATIO)));
	const rx = (i) => reach * RADII[i % RADII.length];
	const px = (i) => W / 2 + Math.cos(angles[i]) * rx(i);
	const py = (i) => H / 2 + Math.sin(angles[i]) * rx(i) * RATIO;

	const shown = $derived(active >= 0 ? active : lastShown);
	const CARD_W = 288;

	const card = $derived.by(() => {
		if (!projects.length || W === 0) return { x: 0, y: 0 };
		const x = px(shown);
		const y = py(shown);
		const gap = SIZES[shown % SIZES.length] / 2 + 22;
		let left = x < W / 2 ? x + gap : x - gap - CARD_W;
		left = Math.max(12, Math.min(W - CARD_W - 12, left));
		const top = Math.max(12, Math.min(H - cardH - 12, y - cardH / 2));
		return { x: left, y: top };
	});

	function enter(i) {
		active = i;
		lastShown = i;
	}

	function leave(i) {
		if (active === i) active = -1;
	}

	// the whole system eases toward a stop while something is hovered, and eases back up
	// when it is released, always from wherever it currently is, so nothing ever snaps
	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let speed = 1;
		let last = performance.now();
		let id = 0;

		function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;

			if (W > 0 && !document.hidden) {
				const target = active >= 0 ? 0 : 1;
				speed += (target - speed) * (1 - Math.exp(-dt / 0.4));
				for (let i = 0; i < angles.length; i++) {
					angles[i] += ((Math.PI * 2) / PERIODS[i % PERIODS.length]) * speed * dt;
				}
			}
			id = requestAnimationFrame(tick);
		}

		id = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(id);
	});
</script>

<div class="scene" class:has-active={active >= 0} bind:clientWidth={W} bind:clientHeight={H}>
	<svg class="orbits" width={W} height={H} viewBox="0 0 {W || 1} {H || 1}" aria-hidden="true">
		{#each projects as _, i (i)}
			<ellipse
				class="orbit"
				cx={W / 2}
				cy={H / 2}
				rx={rx(i)}
				ry={rx(i) * RATIO}
				pathLength="1"
				style:--d="{0.15 + i * 0.18}s"
			/>
		{/each}
	</svg>

	<div class="sun" aria-hidden="true">
		<svg viewBox="0 0 40 40" fill="none">
			<circle cx="20" cy="20" r="17" stroke="var(--ink-strong)" stroke-width="1.1" />
			<circle class="ring" cx="20" cy="20" r="11.5" stroke="var(--ink-soft)" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="0.1 3.2" />
			<circle cx="20" cy="20" r="4.6" fill="var(--accent-cream)" />
		</svg>
	</div>

	{#each projects as project, i (project.slug)}
		{@const size = SIZES[i % SIZES.length]}
		<a
			class="planet"
			class:active={active === i}
			href={`/projects/${project.slug}`}
			aria-label="{project.title}: {project.summary}"
			style:transform="translate({px(i)}px, {py(i)}px)"
			style:--planet="var({project.accent})"
			style:--size="{size}px"
			style:--i={i}
			onpointerenter={() => enter(i)}
			onpointerleave={() => leave(i)}
			onfocus={() => enter(i)}
			onblur={() => leave(i)}
		>
			<span class="body">
				<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
					<circle class="disc" cx="40" cy="40" r="20" />
					{#if i % 4 === 0}
						<path class="mark" d="M20.4 36H59.6M21.3 47H58.7" />
					{:else if i % 4 === 1}
						<ellipse class="ring-line" cx="40" cy="40" rx="34" ry="9" transform="rotate(-18 40 40)" />
					{:else if i % 4 === 2}
						<path class="mark" d="M26 32Q40 26 54 32M23 44Q40 38 57 44" />
					{:else}
						<g class="sat"><circle cx="72" cy="40" r="3.4" /></g>
					{/if}
				</svg>
			</span>
			<span class="name">{project.title}</span>
		</a>
	{/each}

	<div
		class="card"
		class:show={active >= 0}
		style:transform="translate({card.x}px, {card.y}px)"
		style:--planet="var({projects[shown]?.accent ?? '--accent-cream'})"
		bind:clientHeight={cardH}
		aria-hidden="true"
	>
		{#key shown}
			<div class="content">
				<h3>{projects[shown]?.title}</h3>
				<p class="summary">{projects[shown]?.summary}</p>
				<p class="meta">{projects[shown]?.year} / {projects[shown]?.stack.join(' ')}</p>
				<p class="open">open case study <Glyph glyph="->" /></p>
			</div>
		{/key}
	</div>
</div>

<style>
	.scene {
		position: relative;
		width: 100%;
		height: clamp(30rem, calc(100vh - 13rem), 46rem);
		overflow: clip;
	}

	.orbits {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.orbit {
		fill: none;
		stroke: var(--surface-2);
		stroke-width: 1;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 1.6s var(--d) cubic-bezier(0.22, 1, 0.36, 1) forwards;
		transition: stroke 0.5s ease;
	}

	.has-active .orbit {
		stroke: color-mix(in srgb, var(--surface-2) 70%, transparent);
	}

	.sun {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 6.5rem;
		height: 6.5rem;
		translate: -50% -50%;
		pointer-events: none;
		animation: fade 1s 0.1s both;
	}

	.sun svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.ring {
		transform-box: fill-box;
		transform-origin: center;
	}

	.planet {
		position: absolute;
		left: 0;
		top: 0;
		display: block;
		width: 0;
		height: 0;
		will-change: transform;
	}

	/* a roomy invisible hit area so planets are easy to catch while they drift */
	.planet::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		width: calc(var(--size) + 2.25rem);
		height: calc(var(--size) + 2.25rem);
		translate: -50% -50%;
		border-radius: 50%;
	}

	.body {
		position: absolute;
		left: 0;
		top: 0;
		width: calc(var(--size) * 2);
		height: calc(var(--size) * 2);
		translate: -50% -50%;
		border-radius: 50%;
		transition:
			scale 0.55s cubic-bezier(0.3, 1.4, 0.5, 1),
			opacity 0.4s ease;
		animation: appear 0.9s calc(0.45s + var(--i) * 0.14s) cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.body svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.disc {
		fill: color-mix(in srgb, var(--planet) 90%, var(--surface-0));
	}

	.mark {
		stroke: var(--surface-0);
		stroke-opacity: 0.32;
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.ring-line {
		stroke: var(--planet);
		stroke-width: 1.5;
		opacity: 0.85;
	}

	.sat circle {
		fill: var(--accent-cream);
	}

	.sat {
		transform-box: view-box;
		transform-origin: 40px 40px;
	}

	.name {
		position: absolute;
		left: 0;
		top: calc(var(--size) / 2 + 0.7rem);
		translate: -50% 0;
		white-space: nowrap;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: var(--ink-muted);
		transition:
			opacity 0.35s ease,
			color 0.35s ease;
		animation: fade 0.8s calc(0.9s + var(--i) * 0.14s) both;
	}

	.planet.active .body {
		scale: 1.22;
	}

	.has-active .planet:not(.active) .body {
		opacity: 0.4;
	}

	.has-active .planet:not(.active) .name {
		opacity: 0.4;
	}

	.planet.active .name {
		opacity: 0;
	}

	.planet:focus-visible {
		outline: none;
	}

	.planet:focus-visible .body {
		outline: 1px solid var(--ink-muted);
		outline-offset: calc(var(--size) * -0.5 + -0.4rem);
	}

	.card {
		position: absolute;
		left: 0;
		top: 0;
		width: 18rem;
		padding: 1.1rem 1.25rem 1.15rem;
		background: var(--surface-1);
		border: 1px solid color-mix(in srgb, var(--planet) 28%, var(--surface-2));
		opacity: 0;
		pointer-events: none;
		transition:
			transform 0.6s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.3s ease,
			border-color 0.4s ease;
	}

	.card.show {
		opacity: 1;
	}

	.content {
		animation: swap 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.card h3 {
		margin: 0 0 0.4rem;
		font-size: 1.5rem;
	}

	.summary {
		margin: 0 0 0.9rem;
		font-size: 0.95rem;
		line-height: 1.5;
		color: var(--ink-soft);
	}

	.meta {
		margin: 0 0 0.9rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		line-height: 1.5;
		color: var(--ink-muted);
	}

	.open {
		display: flex;
		align-items: center;
		gap: 0.4em;
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.9rem;
		color: var(--ink-strong);
	}

	@media (prefers-reduced-motion: no-preference) {
		.ring {
			animation: turn 90s linear infinite;
		}

		.sat {
			animation: turn 7s linear infinite;
		}
	}

	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
			scale: 0.4;
		}
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	@keyframes swap {
		from {
			opacity: 0;
			transform: translateY(0.4rem);
		}
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}
</style>
