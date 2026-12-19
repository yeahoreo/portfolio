<script>
	import { onMount } from 'svelte';
	import Glyph from '$lib/components/Glyph.svelte';

	// explore=false: small planets riding the cookie rings (home). explore=true: the full
	// solar system. flipping it glides everything between the two layouts.
	let { projects = [], explore = true, fill = false, onexplore = null } = $props();

	const RATIO = 0.52; // orbit height / width in the full view, a gentle tilt
	const SIZES = [30, 36, 32, 26];
	const RADII = [0.36, 0.54, 0.73, 0.92]; // full view, fraction of reach
	const AMBIENT = [19, 30, 39.5, 47]; // home view, in vmin, matches the cookie rings
	const PERIODS = [70, 96, 128, 170]; // seconds per lap
	const START = [-0.9, 2.5, 0.35, 4.1];
	const INTENT_MS = 1100; // hover this long on the home view to open the system
	const CARD_W = 288;

	const lerp = (a, b, t) => a + (b - a) * t;
	const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

	let W = $state(0);
	let H = $state(0);
	let cardH = $state(150);
	let e = $state(explore ? 1 : 0); // eased 0..1 blend between the two layouts
	let angles = $state(projects.map((_, i) => START[i % START.length]));
	let active = $state(-1);
	let lastShown = $state(0);
	let reduced = $state(false);

	let farEl;
	let nearEl;
	let intentTimer = 0;

	// a calm, fixed starfield
	function rng(seed) {
		return () => {
			seed = (seed + 0x6d2b79f5) | 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	function makeStars(count, seed, min, max) {
		const r = rng(seed);
		return Array.from({ length: count }, () => ({
			x: r() * 100,
			y: r() * 100,
			s: min + r() * (max - min),
			o: 0.12 + r() * 0.4,
			tw: r() < 0.22,
			d: r() * 8
		}));
	}

	const far = makeStars(110, 7, 1, 1.8);
	const near = makeStars(34, 21, 1.6, 2.6);

	const v = $derived(Math.min(W, H) / 100);
	const reach = $derived(Math.max(120, Math.min(W / 2 - 70, (H / 2 - 56) / RATIO)));
	const cx = $derived(lerp(W - 24 * v, W / 2, e));
	const cy = $derived(H / 2);
	const ratio = $derived(lerp(1, RATIO, e));
	const rx = (i) => lerp(AMBIENT[i % 4] * v, reach * RADII[i % 4], e);
	const px = (i) => cx + Math.cos(angles[i]) * rx(i);
	const py = (i) => cy + Math.sin(angles[i]) * rx(i) * ratio;
	const sizeOf = (i) => SIZES[i % 4] * lerp(0.72, 1, e);
	const sunSize = $derived(lerp(21 * v, 104, e));
	const beltR = $derived((rx(1) + rx(2)) / 2);

	const shown = $derived(active >= 0 ? active : lastShown);

	const card = $derived.by(() => {
		if (!projects.length || W === 0) return { x: 0, y: 0 };
		const x = px(shown);
		const y = py(shown);
		const gap = sizeOf(shown) / 2 + 22;
		let left = x < W / 2 ? x + gap : x - gap - CARD_W;
		left = Math.max(12, Math.min(W - CARD_W - 12, left));
		const top = Math.max(12, Math.min(H - cardH - 12, y - cardH / 2));
		return { x: left, y: top };
	});

	function enter(i) {
		active = i;
		lastShown = i;
		if (!explore) {
			clearTimeout(intentTimer);
			intentTimer = setTimeout(() => onexplore?.(), INTENT_MS);
		}
	}

	function leave(i) {
		if (active === i) active = -1;
		clearTimeout(intentTimer);
	}

	function click(ev) {
		if (!explore) {
			ev.preventDefault();
			clearTimeout(intentTimer);
			onexplore?.();
		}
	}

	// leaving the home view cancels any pending hover-open
	$effect(() => {
		if (explore) clearTimeout(intentTimer);
	});

	// reduced motion: no drifting, and the layouts swap without travelling
	$effect(() => {
		if (reduced) e = explore ? 1 : 0;
	});

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let mx = 0;
		let my = 0;
		let sx = 0;
		let sy = 0;
		const onMove = (ev) => {
			mx = (ev.clientX / window.innerWidth) * 2 - 1;
			my = (ev.clientY / window.innerHeight) * 2 - 1;
		};
		window.addEventListener('pointermove', onMove, { passive: true });

		let id = 0;
		if (!reduced) {
			let speed = 1; // orbit speed, eased toward a stop while something is hovered
			let p = explore ? 1 : 0; // linear progress of the layout change
			let last = performance.now();

			const tick = (now) => {
				const dt = Math.min(0.05, (now - last) / 1000);
				last = now;

				if (W > 0 && !document.hidden) {
					speed += ((active >= 0 ? 0 : 1) - speed) * (1 - Math.exp(-dt / 0.4));
					for (let i = 0; i < angles.length; i++) {
						angles[i] += ((Math.PI * 2) / PERIODS[i % 4]) * speed * dt;
					}

					// the layout always travels from where it is toward where it should be
					const target = explore ? 1 : 0;
					if (p !== target) {
						const step = dt / 1.3;
						p = Math.abs(target - p) <= step ? target : p + Math.sign(target - p) * step;
						e = ease(p);
					}

					sx += (mx - sx) * (1 - Math.exp(-dt / 0.7));
					sy += (my - sy) * (1 - Math.exp(-dt / 0.7));
					const zoom = 1 + 0.1 * e;
					if (farEl) farEl.style.transform = `translate3d(${sx * -6}px, ${sy * -6}px, 0) scale(${zoom})`;
					if (nearEl) nearEl.style.transform = `translate3d(${sx * -16}px, ${sy * -16}px, 0) scale(${1 + 0.18 * e})`;
				}
				id = requestAnimationFrame(tick);
			};
			id = requestAnimationFrame(tick);
		}

		return () => {
			cancelAnimationFrame(id);
			clearTimeout(intentTimer);
			window.removeEventListener('pointermove', onMove);
		};
	});
</script>

<div
	class="scene"
	class:fill
	class:explore
	class:has-active={active >= 0}
	bind:clientWidth={W}
	bind:clientHeight={H}
>
	<div class="stars far" bind:this={farEl} aria-hidden="true">
		{#each far as s, i (i)}
			<span class="star" class:tw={s.tw} style:left="{s.x}%" style:top="{s.y}%" style:width="{s.s}px" style:height="{s.s}px" style:--o={s.o} style:animation-delay="{s.d}s"></span>
		{/each}
	</div>
	<div class="stars near" bind:this={nearEl} aria-hidden="true">
		{#each near as s, i (i)}
			<span class="star" class:tw={s.tw} style:left="{s.x}%" style:top="{s.y}%" style:width="{s.s}px" style:height="{s.s}px" style:--o={s.o} style:animation-delay="{s.d}s"></span>
		{/each}
	</div>

	<svg class="orbits" width={W} height={H} viewBox="0 0 {W || 1} {H || 1}" aria-hidden="true">
		{#each projects as project, i (project.slug)}
			<ellipse
				class="orbit"
				class:hot={active === i}
				cx={cx}
				cy={cy}
				rx={rx(i)}
				ry={rx(i) * ratio}
				pathLength="1"
				style:--d="{0.15 + i * 0.18}s"
				style:--planet="var({project.accent})"
			/>
		{/each}
		<!-- a ring of fine dots drifting between the middle orbits -->
		<ellipse class="belt" cx={cx} cy={cy} rx={beltR} ry={beltR * ratio} />
	</svg>

	<div class="sun" aria-hidden="true" style:left="{cx}px" style:top="{cy}px" style:width="{sunSize}px" style:height="{sunSize}px">
		<svg viewBox="0 0 40 40" fill="none">
			<circle class="edge" cx="20" cy="20" r="17" />
			<circle class="ring" cx="20" cy="20" r="11.5" />
			<circle class="core" cx="20" cy="20" r="4.6" style:opacity={lerp(0.1, 1, e)} />
		</svg>
	</div>

	{#each projects as project, i (project.slug)}
		<a
			class="planet"
			class:active={active === i}
			class:intent={!explore && active === i}
			href={`/projects/${project.slug}`}
			aria-label="{project.title}: {project.summary}"
			style:transform="translate({px(i)}px, {py(i)}px)"
			style:--planet="var({project.accent})"
			style:--size="{sizeOf(i)}px"
			style:--i={i}
			onpointerenter={() => enter(i)}
			onpointerleave={() => leave(i)}
			onfocus={() => enter(i)}
			onblur={() => leave(i)}
			onclick={click}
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
					<circle class="wait" cx="40" cy="40" r="28" pathLength="1" />
				</svg>
			</span>
			<span class="name">{project.title}</span>
		</a>
	{/each}

	<div
		class="card"
		class:show={explore && active >= 0}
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
		pointer-events: none;
	}

	/* home: the system is the page background */
	.scene.fill {
		position: fixed;
		inset: 0;
		height: auto;
		z-index: 0;
	}

	.stars {
		position: absolute;
		inset: 0;
		will-change: transform;
	}

	.star {
		position: absolute;
		border-radius: 50%;
		background: var(--ink-soft);
		opacity: var(--o);
	}

	.orbits {
		position: absolute;
		inset: 0;
	}

	.orbit {
		fill: none;
		stroke: var(--surface-2);
		stroke-width: 1;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 1.8s var(--d) cubic-bezier(0.22, 1, 0.36, 1) forwards;
		transition: stroke 0.5s ease;
	}

	.has-active .orbit {
		stroke: color-mix(in srgb, var(--surface-2) 70%, transparent);
	}

	/* the orbit of the hovered planet takes its colour */
	.has-active .orbit.hot {
		stroke: color-mix(in srgb, var(--planet) 55%, var(--surface-2));
	}

	.belt {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-dasharray: 0.1 9;
		opacity: 0.45;
	}

	.sun {
		position: absolute;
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

	.sun .edge {
		stroke: var(--ink-strong);
		stroke-width: 1.1;
		vector-effect: non-scaling-stroke;
	}

	.sun .ring {
		stroke: var(--ink-soft);
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-dasharray: 0.1 3.2;
		transform-box: fill-box;
		transform-origin: center;
	}

	.sun .core {
		fill: var(--accent-cream);
	}

	.planet {
		position: absolute;
		left: 0;
		top: 0;
		display: block;
		width: 0;
		height: 0;
		pointer-events: auto;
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

	/* on the home view, hovering fills this ring; when it closes the system opens */
	.wait {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transform: rotate(-90deg);
		transform-origin: 40px 40px;
		transition: stroke-dashoffset 0.35s ease;
	}

	.planet.intent .wait {
		stroke-dashoffset: 0;
		transition-duration: 1.1s;
		transition-timing-function: linear;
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

	.planet.active .name {
		color: var(--ink-base);
	}

	.has-active .planet:not(.active) .body,
	.has-active .planet:not(.active) .name {
		opacity: 0.4;
	}

	/* in the full system the card replaces the label */
	.explore .planet.active .name {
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
		.sun .ring {
			animation: turn 90s linear infinite;
		}

		.sat {
			animation: turn 7s linear infinite;
		}

		.belt {
			animation: drift 80s linear infinite;
		}

		.star.tw {
			animation: twinkle 7s ease-in-out infinite;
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

	@keyframes drift {
		to {
			stroke-dashoffset: -900;
		}
	}

	@keyframes twinkle {
		50% {
			opacity: calc(var(--o) * 0.3);
		}
	}
</style>
