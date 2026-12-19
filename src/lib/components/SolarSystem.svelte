<script>
	import { onMount } from 'svelte';
	import Glyph from '$lib/components/Glyph.svelte';
	import { sky } from '$lib/sky.svelte.js';

	// explore=false: small planets riding the cookie rings (home). explore=true: the full
	// solar system. flipping it glides everything between the two layouts.
	let { projects = [], explore = true, fill = false, onexplore = null } = $props();

	const RATIO = 0.52; // orbit height / width in the full view, a gentle tilt
	const SIZES = [34, 40, 36, 30];
	const RADII = [0.36, 0.54, 0.73, 0.92]; // full view, fraction of reach
	const AMBIENT = [19, 30, 39.5, 47]; // home view, in vmin, matches the cookie rings
	const PERIODS = [70, 96, 128, 170]; // seconds per lap
	const START = [-0.9, 2.5, 0.35, 4.1];
	const INTENT_MS = 1100; // hover this long on the home view to open the system
	const CARD_W = 288;

	// halftone shading: a hex grid of dots that grow toward the unlit side of each planet,
	// the same dot language as the nebula. light comes from the upper left.
	const SHADE = (() => {
		const out = [];
		const sp = 3.1;
		const L = [-0.55, -0.62, 0.56];
		for (let row = 0; row < 28; row++) {
			for (let col = 0; col < 28; col++) {
				const x = 19 + col * sp + (row % 2) * (sp / 2);
				const y = 19 + row * sp * 0.866;
				const nx = (x - 40) / 20;
				const ny = (y - 40) / 20;
				const d2 = nx * nx + ny * ny;
				if (d2 > 1.04) continue;
				const nz = Math.sqrt(Math.max(0, 1 - d2));
				const lit = nx * L[0] + ny * L[1] + nz * L[2];
				if (lit < 0.42) out.push({ x, y, r: ((0.42 - lit) / 0.42) * 1.65 + 0.15 });
			}
		}
		return out;
	})();

	const MOONS = {
		'akkas-collection': [{ r: 31, s: 2.1, dur: 12 }],
		atmos: [
			{ r: 30, s: 1.9, dur: 17 },
			{ r: 25, s: 1.4, dur: 9 }
		],
		'oreos-cafe': [{ r: 31, s: 2.4, dur: 7 }]
	};

	const lerp = (a, b, t) => a + (b - a) * t;
	const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

	let W = $state(0);
	let H = $state(0);
	let cardH = $state(150);
	let e = $state(explore ? 1 : 0); // eased 0..1 blend between the two layouts
	let angles = $state(projects.map((_, i) => START[i % START.length]));
	let active = $state(-1);
	let lastShown = $state(0);
	let glide = $state(false);
	let glideTimer = 0;
	let reduced = $state(false);

	let intentTimer = 0;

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
		// the card only travels when it is already showing and you move to another planet;
		// otherwise it just appears where it belongs
		if (explore && active >= 0 && active !== i) {
			glide = true;
			clearTimeout(glideTimer);
			glideTimer = setTimeout(() => (glide = false), 800);
		}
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

	$effect(() => {
		sky.zoom = e;
	});

	// reduced motion: no drifting, and the layouts swap without travelling
	$effect(() => {
		if (reduced) e = explore ? 1 : 0;
	});

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		sky.ship = true;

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

				}
				id = requestAnimationFrame(tick);
			};
			id = requestAnimationFrame(tick);
		}

		return () => {
			cancelAnimationFrame(id);
			clearTimeout(intentTimer);
			clearTimeout(glideTimer);
			sky.ship = false;
			sky.zoom = 0;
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
					<defs>
						<clipPath id="clip-{project.slug}"><circle cx="40" cy="40" r="20" /></clipPath>
					</defs>
					<circle class="disc" cx="40" cy="40" r="20" />
					<g clip-path="url(#clip-{project.slug})">
						{#if project.slug === 'akkas-collection'}
							<!-- a cut gem: crown, girdle, pavilion -->
							<path class="mark" d="M20.9 34H59.1M20.9 34L40 59.5L59.1 34M30.5 34L40 59.5L49.5 34M40 34V59.5M30.5 34L35 20.6M49.5 34L45 20.6M40 34L35 20.6M40 34L45 20.6" />
						{:else if project.slug === 'atmos'}
							<!-- cloud bands drifting at different speeds -->
							<g class="clouds c1"><path d="M-40 29q10-4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" /></g>
							<g class="clouds c2"><path d="M-40 40q10 4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" /></g>
							<g class="clouds c3"><path d="M-40 51q10-3 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" /></g>
						{:else if project.slug === 'oreos-cafe'}
							<!-- the embossed cookie face -->
							<circle class="emboss" cx="40" cy="40" r="14" />
							<circle class="emboss fine" cx="40" cy="40" r="9" />
							<circle cx="40" cy="40" r="4.6" fill="var(--accent-cream)" />
						{:else}
							<path class="mark" d="M20.4 36H59.6M21.3 47H58.7" />
						{/if}
						{#each SHADE as d, k (k)}
							<circle class="shade" cx={d.x} cy={d.y} r={d.r} />
						{/each}
					</g>
					{#if project.slug === 'akkas-collection'}
						<path class="spark" d="M49.5 27v6M46.5 30h6" />
					{/if}
					{#if project.slug === 'roamly'}
						<g transform="rotate(-18 40 40)">
							<ellipse class="ring-line" cx="40" cy="40" rx="34" ry="9" />
							<circle class="ringsat" r="1.9" />
						</g>
					{/if}
					{#each MOONS[project.slug] ?? [] as m, k (k)}
						<g class="sat" style:animation-duration="{m.dur}s"><circle cx={40 + m.r} cy="40" r={m.s} /></g>
					{/each}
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
		style:transition={glide ? undefined : 'opacity 0.3s ease, border-color 0.4s ease'}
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

	.shade {
		fill: var(--surface-0);
		opacity: 0.8;
	}

	.spark {
		stroke: var(--accent-cream);
		stroke-width: 1.1;
		stroke-linecap: round;
		transform-box: fill-box;
		transform-origin: center;
	}

	.clouds path {
		fill: none;
		stroke: var(--surface-0);
		stroke-opacity: 0.3;
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.emboss {
		fill: none;
		stroke: var(--surface-0);
		stroke-opacity: 0.45;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-dasharray: 0.1 3.3;
	}

	.emboss.fine {
		stroke-dasharray: 0.1 2.6;
	}

	.ringsat {
		fill: var(--accent-cream);
		offset-path: path('M6 40a34 9 0 1 0 68 0a34 9 0 1 0 -68 0');
		offset-rotate: 0deg;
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

		.spark {
			animation: sparkle 5s ease-in-out infinite;
		}

		.clouds.c1 {
			animation: slide 7s linear infinite;
		}

		.clouds.c2 {
			animation: slide 11s linear infinite;
		}

		.clouds.c3 {
			animation: slide 16s linear infinite;
		}

		.ringsat {
			animation: runring 8s linear infinite;
		}

		.belt {
			animation: drift 80s linear infinite;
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

	@keyframes slide {
		to {
			transform: translateX(40px);
		}
	}

	@keyframes sparkle {
		0%,
		70%,
		100% {
			opacity: 0;
			transform: scale(0.3) rotate(0deg);
		}
		82% {
			opacity: 1;
			transform: scale(1) rotate(45deg);
		}
	}

	@keyframes runring {
		from {
			offset-distance: 0%;
		}
		to {
			offset-distance: 100%;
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
</style>
