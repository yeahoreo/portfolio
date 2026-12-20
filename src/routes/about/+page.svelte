<script>
	import { siteConfig, techGroups, swatches, about } from '$lib/data/site.js';
	import Glyph from '$lib/components/Glyph.svelte';
	import Icon from '$lib/components/Icon.svelte';

	// the station: four modules around a hub. each one holds a part of the page
	const modules = [
		{ id: 'observatory', label: 'observatory', x: 185, y: 24, w: 150, h: 82, accent: '--accent-sky' },
		{ id: 'workshop', label: 'workshop', x: 16, y: 168, w: 136, h: 84, accent: '--accent-gold' },
		{ id: 'dock', label: 'dock', x: 368, y: 168, w: 136, h: 84, accent: '--accent-sage' },
		{ id: 'comms', label: 'comms', x: 185, y: 314, w: 150, h: 82, accent: '--accent-clay' }
	];
	const corridors = {
		observatory: 'M254 164V106M266 164V106',
		workshop: 'M214 204H152M214 216H152',
		dock: 'M306 204H368M306 216H368',
		comms: 'M254 256V314M266 256V314'
	};

	let selected = $state('observatory');
	let hovered = $state('');
	let email = $state('');
	$effect(() => {
		email = siteConfig.emailParts.join('@');
	});

	// modules are octagon-ish: corners cut, so they read as hull sections
	const hull = (m, c = 12) =>
		`${m.x + c},${m.y} ${m.x + m.w - c},${m.y} ${m.x + m.w},${m.y + c} ${m.x + m.w},${m.y + m.h - c} ${m.x + m.w - c},${m.y + m.h} ${m.x + c},${m.y + m.h} ${m.x},${m.y + m.h - c} ${m.x},${m.y + c}`;

	function pick(id) {
		selected = id;
	}
	function key(ev, id) {
		if (ev.key === 'Enter' || ev.key === ' ') {
			ev.preventDefault();
			pick(id);
		}
	}
</script>

<main class="wrap">
	<h1>about</h1>

	<div class="grid">
		<!-- the station: visual map of the page. phones get the tab row below instead -->
		<figure class="station" aria-label="space station map: choose a module">
			<svg viewBox="0 0 520 420" fill="none">
				{#each modules as m (m.id)}
					<path
						class="corridor"
						class:on={selected === m.id || hovered === m.id}
						style:--a="var({m.accent})"
						d={corridors[m.id]}
					/>
				{/each}

				<!-- the hub -->
				<g class="hub">
					<circle class="edge" cx="260" cy="210" r="46" />
					<circle class="ring" cx="260" cy="210" r="33" />
					<circle class="core" cx="260" cy="210" r="11" />
				</g>

				{#each modules as m, mi (m.id)}
					<g
						class="module"
						class:selected={selected === m.id}
						class:hot={hovered === m.id}
						style:--a="var({m.accent})"
						style:--d="{mi * 0.08}s"
						role="button"
						tabindex="0"
						aria-pressed={selected === m.id}
						aria-label={m.label}
						onclick={() => pick(m.id)}
						onkeydown={(ev) => key(ev, m.id)}
						onpointerenter={() => (hovered = m.id)}
						onpointerleave={() => (hovered = '')}
						onfocus={() => (hovered = m.id)}
						onblur={() => (hovered = '')}
					>
						<polygon class="hull" points={hull(m)} />
						{#if m.id === 'observatory'}
							<path class="dome" d="M235 24a25 25 0 0 1 50 0" />
							<path class="detail" d="M260 -1V-12M254 -8H266" />
						{:else if m.id === 'workshop'}
							<path class="detail" d="M30 184h22M30 192h22M30 200h22" />
						{:else if m.id === 'dock'}
							<path class="detail" d="M504 188h12M504 232h12M516 184v8M516 228v8" />
						{:else}
							<path class="detail" d="M260 396v10M244 412a16 16 0 0 0 32 0" />
						{/if}
						{#each [0, 1, 2, 3] as w (w)}
							<circle class="port" cx={m.x + m.w * (0.2 + w * 0.2)} cy={m.y + 24} r="3.2" />
						{/each}
						<text class="name" x={m.x + m.w / 2} y={m.y + m.h - 18} text-anchor="middle">{m.label}</text>
					</g>
				{/each}
			</svg>
			<figcaption class="legend">you are on earth. pick a module.</figcaption>
		</figure>

		<div class="side">
			<div class="tabs" role="tablist" aria-label="modules">
				{#each modules as m (m.id)}
					<button type="button" role="tab" aria-selected={selected === m.id} class:on={selected === m.id} onclick={() => pick(m.id)}>
						{m.label}
					</button>
				{/each}
			</div>

			{#key selected}
				<section class="panel">
					{#if selected === 'observatory'}
						<h2>observatory</h2>
						<p>{about.intro}</p>
						{#each about.space as line (line)}
							<p class="soft">{line}</p>
						{/each}
					{:else if selected === 'workshop'}
						<h2>workshop</h2>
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
						<div class="info-row">
							<span class="label">fonts</span>
							<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
							<span>space mono <span class="muted">/</span> <span class="sans-sample">space grotesk</span></span>
						</div>
						<div class="swatches" role="list" aria-label="color palette tokens">
							{#each swatches as swatch (swatch.token)}
								<div class="swatch" class:dark-text={swatch.darkText} class:bordered={swatch.border} role="listitem" style:background={`var(${swatch.token})`}>
									{swatch.label}
								</div>
							{/each}
						</div>
					{:else if selected === 'dock'}
						<h2>dock</h2>
						<ul class="link-list">
							<li>
								<a class="ext-link mono" href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
									<Icon name="github" size="1.05em" /><span>github</span><Glyph glyph="/>" />
								</a>
							</li>
							<li>
								<a class="ext-link mono" href="/projects">
									<Icon name="terminal" size="1.05em" /><span>projects</span><Glyph glyph="/>" />
								</a>
							</li>
							<li>
								<a class="ext-link mono" href="https://github.com/yeahoreo/portfolio" target="_blank" rel="noreferrer">
									<span>source repo</span><Glyph glyph="/>" />
								</a>
							</li>
						</ul>
					{:else}
						<h2>comms</h2>
						<p>the fastest way to reach me is a transmission.</p>
						<ul class="link-list">
							<li>
								<a class="ext-link mono" href="/contact">
									<Icon name="mail" size="1.05em" /><span>open a channel</span><Glyph glyph="/>" />
								</a>
							</li>
						</ul>
						{#if email}<p class="soft mono small">{email}</p>{/if}
					{/if}
				</section>
			{/key}
		</div>
	</div>
</main>

<style>
	.wrap {
		width: 100%;
		max-width: 72rem;
		margin: 0 auto 6rem;
		padding: 0 var(--gutter-narrow);
	}

	.grid {
		display: grid;
		grid-template-columns: minmax(0, 38rem) minmax(0, 1fr);
		gap: 3rem;
		align-items: start;
		margin-top: 1.5rem;
	}

	.station {
		margin: 0;
	}

	.station svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.legend {
		margin-top: 0.5rem;
		text-align: center;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--ink-muted);
	}

	/* ---- station art ---- */
	.corridor {
		stroke: var(--surface-2);
		stroke-width: 1.4;
		transition: stroke 0.4s ease;
	}

	.corridor.on {
		stroke: var(--a);
	}

	.hub .edge {
		stroke: var(--ink-strong);
		stroke-width: 1.3;
	}

	.hub .ring {
		stroke: var(--ink-soft);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-dasharray: 0.1 6.2;
		transform-box: fill-box;
		transform-origin: center;
	}

	.hub .core {
		fill: var(--accent-cream);
	}

	.module {
		cursor: pointer;
		outline: none;
		animation: rise 0.7s var(--d) cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}

	.hull {
		fill: var(--surface-1);
		stroke: color-mix(in srgb, var(--ink-muted) 45%, var(--surface-2));
		stroke-width: 1.4;
		transition:
			fill 0.35s ease,
			stroke 0.35s ease;
	}

	.dome,
	.detail {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1.3;
		stroke-linecap: round;
		transition: stroke 0.35s ease;
	}

	.port {
		fill: var(--ink-muted);
		transition: fill 0.35s ease;
	}

	.name {
		font-family: var(--font-mono);
		font-size: 12.5px;
		fill: var(--ink-soft);
		transition: fill 0.35s ease;
	}

	.module.hot .hull,
	.module:focus-visible .hull {
		fill: color-mix(in srgb, var(--a) 10%, var(--surface-1));
		stroke: color-mix(in srgb, var(--a) 70%, var(--surface-2));
	}

	.module.selected .hull {
		fill: color-mix(in srgb, var(--a) 16%, var(--surface-1));
		stroke: var(--a);
	}

	.module.hot .port,
	.module.selected .port,
	.module:focus-visible .port {
		fill: var(--accent-cream);
	}

	.module.hot .dome,
	.module.hot .detail,
	.module.selected .dome,
	.module.selected .detail {
		stroke: var(--a);
	}

	.module.hot .name,
	.module.selected .name {
		fill: var(--ink-strong);
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.hub .ring {
			animation: turn 80s linear infinite;
		}

		.module.selected .port:nth-of-type(odd) {
			animation: blink 3.2s ease-in-out infinite;
		}
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes blink {
		50% {
			fill: var(--ink-muted);
		}
	}

	/* ---- the panel ---- */
	.side {
		min-width: 0;
	}

	.tabs {
		display: none;
	}

	.panel {
		animation: swap 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.panel h2 {
		margin-top: 0;
	}

	.panel p {
		max-width: 34rem;
		line-height: 1.6;
	}

	.soft {
		color: var(--ink-soft);
	}

	.small {
		font-size: 0.95rem;
	}

	@keyframes swap {
		from {
			opacity: 0;
			transform: translateY(0.6rem);
		}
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

	.link-list a {
		font-size: 1.2rem;
	}

	.info-row {
		font-family: var(--font-mono);
		font-size: 1.05rem;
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
		font-size: 0.85rem;
		padding: 0.22rem 0.5rem;
		min-width: 4.2rem;
		text-align: center;
		color: var(--ink-strong);
	}

	.swatch.dark-text {
		color: var(--surface-0);
	}

	.swatch.bordered {
		box-shadow: inset 0 0 0 2px var(--surface-2);
	}

	/* ---- phones and narrow screens: no map, a tab row ---- */
	@media (max-width: 860px) {
		.grid {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.station {
			display: none;
		}

		.tabs {
			display: flex;
			flex-wrap: wrap;
			gap: 0.4rem 1.25rem;
			margin-bottom: 1.25rem;
			font-family: var(--font-mono);
			font-size: 1.05rem;
		}

		.tabs button {
			color: var(--ink-muted);
			transition: color 0.3s ease;
		}

		.tabs button.on,
		.tabs button:hover {
			color: var(--ink-strong);
		}
	}
</style>
