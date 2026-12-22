<script>
	// the full-screen map. all positions are in "system widths" from the home system.
	let {
		open = false,
		core = { x: -9, y: -3.2 },
		radius = 16,
		secrets = [],
		found = {},
		stars = [],
		current = 0,
		view = { x: 0, y: 0 },
		heading = 0,
		onclose,
		ongo,
		onstar
	} = $props();

	const PHI = -2.73; // same arm rotation as the sky, so the map matches what you fly through

	// deterministic dots for the four arms and the core
	const dots = (() => {
		let seed = 91;
		const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
		const out = [];
		for (let a = 0; a < 4; a++) {
			for (let i = 0; i < 170; i++) {
				const t = Math.pow(r(), 0.8);
				const th = PHI + (a * Math.PI) / 2 + 2.6 * Math.log(1 + 4 * t) + (r() - 0.5) * 0.45;
				const rr = 0.08 + 0.92 * t + (r() - 0.5) * 0.07;
				out.push({ x: Math.cos(th) * rr, y: Math.sin(th) * rr, s: 0.06 + r() * 0.1, o: 0.2 + r() * 0.5 });
			}
		}
		for (let i = 0; i < 160; i++) {
			const rr = Math.abs(r() + r() + r() - 1.5) * 0.09;
			const th = r() * 6.283;
			out.push({ x: Math.cos(th) * rr, y: Math.sin(th) * rr, s: 0.07 + r() * 0.11, o: 0.35 + r() * 0.55 });
		}
		return out;
	})();

	const box = $derived(`${core.x - radius - 1} ${core.y - radius - 1} ${2 * radius + 2} ${2 * radius + 2}`);
	const count = $derived(secrets.filter((s) => found[s.id]).length);

	let svg;
	function click(ev) {
		const m = svg.getScreenCTM();
		if (!m) return;
		const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
		ongo?.(p.x, p.y);
	}
</script>

<div class="gmap" class:open role="dialog" aria-label="galaxy map" aria-hidden={!open} inert={!open}>
	<header>
		<h2>galaxy map</h2>
		<p class="read">
			x {(view.x * 3).toFixed(1)} / y {(view.y * 3).toFixed(1)} kly <span>hdg {String(Math.round(heading)).padStart(3, '0')}&deg;</span>
		</p>
		<button type="button" class="close" onclick={() => onclose?.()}>close <kbd>m</kbd></button>
	</header>

	<div class="body">
		<svg bind:this={svg} viewBox={box} preserveAspectRatio="xMidYMid meet" onclick={click} role="presentation">
			{#each [0.35, 0.65, 1] as f (f)}
				<circle class="ring" cx={core.x} cy={core.y} r={radius * f} />
			{/each}
			<path class="ring" d="M{core.x - radius} {core.y}h{radius * 2}M{core.x} {core.y - radius}v{radius * 2}" />
			{#each dots as d, i (i)}
				<circle class="dot" cx={core.x + d.x * radius} cy={core.y + d.y * radius} r={d.s} opacity={d.o} />
			{/each}

			{#each secrets as s (s.id)}
				<g class="mark" class:found={found[s.id]}>
					<circle class="hit" cx={s.x} cy={s.y} r="1.2" />
					<circle class="pin" cx={s.x} cy={s.y} r="0.55" />
					<text x={s.x} y={s.y + 1.45}>{found[s.id] ? s.name : '?'}</text>
				</g>
			{/each}

			{#each stars as star, i (i)}
				<g
					class="star"
					class:here={i === current}
					role="button"
					tabindex="0"
					aria-label="fly to {star.name}"
					onclick={(ev) => {
						ev.stopPropagation();
						onstar?.(i);
					}}
					onkeydown={(ev) => ev.key === 'Enter' && onstar?.(i)}
				>
					<circle class="hit" cx={star.x} cy={star.y} r="1" />
					<circle class="sun" cx={star.x} cy={star.y} r="0.34" />
					<text x={star.x} y={star.y - 0.8}>{star.name}</text>
				</g>
			{/each}

			<g transform="translate({view.x} {view.y})">
				<circle class="ping" r="0.9" />
				<path class="ship" d="M0 -0.75L0.48 0.55L0 0.32L-0.48 0.55Z" transform="rotate({heading})" />
			</g>
		</svg>

		<aside>
			<h3>discovery log <span>{count} / {secrets.length}</span></h3>
			<div class="bar"><i style:width="{(count / Math.max(1, secrets.length)) * 100}%"></i></div>
			<ul>
				{#each secrets as s (s.id)}
					<li class:found={found[s.id]}>
						<button type="button" disabled={!found[s.id]} onclick={() => ongo?.(s.x, s.y)}>
							<strong>{found[s.id] ? s.name : 'unknown signal'}</strong>
							<span>{found[s.id] ? s.fact : 'drift close to it to log it.'}</span>
						</button>
					</li>
				{/each}
			</ul>
			<p class="tip">click anywhere on the map to jump there.</p>
		</aside>
	</div>
</div>

<style>
	/* grows out of the mini-map's corner, and shrinks back into it */
	.gmap {
		position: fixed;
		inset: 0;
		z-index: 55;
		display: flex;
		flex-direction: column;
		padding: 1.5rem 2rem 2rem;
		background: var(--surface-0);
		font-family: var(--font-mono);
		transform-origin: calc(100% - 6rem) calc(100% - 4rem);
		scale: 0.1;
		opacity: 0;
		visibility: hidden;
		transition:
			scale 0.5s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.3s ease,
			visibility 0s 0.5s;
	}

	.gmap.open {
		scale: 1;
		opacity: 1;
		visibility: visible;
		transition:
			scale 0.55s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.25s ease,
			visibility 0s;
	}

	header {
		display: flex;
		align-items: baseline;
		gap: 2rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--surface-2);
	}

	h2,
	h3 {
		margin: 0;
	}

	h2 {
		font-size: 1.6rem;
	}

	.read {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-muted);
	}

	.read span {
		margin-left: 1rem;
	}

	.close {
		margin-left: auto;
		color: var(--ink-soft);
		transition: color 0.3s ease;
	}

	.close:hover,
	.close:focus-visible {
		color: var(--ink-strong);
	}

	kbd {
		font: inherit;
		font-size: 0.75rem;
		border: 1px solid var(--surface-2);
		padding: 0.05rem 0.4rem;
		margin-left: 0.4rem;
	}

	.body {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 19rem;
		gap: 2rem;
		padding-top: 1rem;
	}

	svg {
		width: 100%;
		height: 100%;
	}

	.ring {
		fill: none;
		stroke: var(--surface-2);
		stroke-width: 0.05;
	}

	.dot {
		fill: var(--accent-cream);
	}

	.hit {
		fill: transparent;
	}

	text {
		font-size: 0.75px;
		text-anchor: middle;
		fill: var(--ink-soft);
		transition: fill 0.3s ease;
	}

	.pin {
		fill: var(--surface-0);
		stroke: var(--ink-muted);
		stroke-width: 0.1;
		stroke-dasharray: 0.25 0.2;
	}

	.found .pin {
		stroke: var(--accent-clay);
		stroke-dasharray: none;
		fill: var(--accent-clay);
	}

	.star {
		outline: none;
	}

	.sun {
		fill: var(--accent-gold);
		stroke: var(--ink-strong);
		stroke-width: 0;
		transition: stroke-width 0.25s ease;
	}

	.star.here .sun {
		stroke-width: 0.18;
	}

	.star:hover .sun,
	.star:focus-visible .sun {
		stroke-width: 0.4;
	}

	.star:hover text {
		fill: var(--ink-strong);
	}

	.ship {
		fill: var(--ink-strong);
	}

	.ping {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 0.07;
		animation: ping 2s ease-out infinite;
		transform-box: fill-box;
		transform-origin: center;
	}

	@keyframes ping {
		from {
			opacity: 0.8;
			scale: 0.5;
		}
		to {
			opacity: 0;
			scale: 2;
		}
	}

	aside {
		overflow-y: auto;
		border-left: 1px solid var(--surface-2);
		padding-left: 1.5rem;
	}

	h3 {
		display: flex;
		justify-content: space-between;
		font-size: 1rem;
	}

	h3 span {
		font-family: var(--font-mono);
		color: var(--ink-muted);
	}

	.bar {
		height: 2px;
		margin: 0.7rem 0 1rem;
		background: var(--surface-2);
	}

	.bar i {
		display: block;
		height: 100%;
		background: var(--accent-cream);
		transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li button {
		width: 100%;
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.7rem 0.8rem;
		margin-bottom: 0.5rem;
		border: 1px dashed var(--surface-2);
		color: var(--ink-muted);
		transition:
			border-color 0.3s ease,
			translate 0.3s cubic-bezier(0.22, 1, 0.36, 1);
	}

	li.found button {
		border-style: solid;
		color: var(--ink-soft);
	}

	li.found button:hover,
	li.found button:focus-visible {
		border-color: var(--ink-muted);
		translate: -3px 0;
	}

	strong {
		font-weight: 400;
		font-size: 0.85rem;
		color: var(--ink-base);
	}

	li span {
		font-size: 0.72rem;
		line-height: 1.5;
	}

	.tip {
		font-size: 0.72rem;
		color: var(--ink-muted);
	}

	@media (max-width: 860px) {
		.body {
			grid-template-columns: 1fr;
			grid-template-rows: minmax(0, 1fr) 40%;
		}

		aside {
			border-left: 0;
			padding-left: 0;
		}
	}
</style>
