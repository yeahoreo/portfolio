<script>
	import { onMount } from 'svelte';
	import { sky } from '$lib/sky.svelte.js';
	import { settings, status, saveSettings } from '$lib/settings.svelte.js';
	import { sfx } from '$lib/audio.js';

	// a three step welcome, shown once, on the pages where there is space to explore.
	// it never blocks anything: you can ignore it and just start playing.
	let touch = $state(false);
	let step = $state(0);
	onMount(() => (touch = window.matchMedia('(hover: none)').matches));

	const steps = $derived([
		{
			title: 'these planets are my projects',
			text: touch ? 'tap one to open the system, then tap a planet twice to land on it.' : 'hover one to open the system, then click a planet to land on it.'
		},
		{
			title: 'you can fly around',
			text: touch ? 'drag to drift, pinch to zoom.' : 'drag to drift, scroll to zoom, space to warp.'
		},
		{
			title: 'there is more out there',
			text: touch ? 'open the mini-map for the galaxy. a few things are hidden in it.' : 'press m for the galaxy map. a few things are hidden in it.'
		}
	]);
	const show = $derived(status.loaded && sky.ship && !sky.landing && !sky.covered && !settings.seenIntro);

	function close() {
		settings.seenIntro = true;
		saveSettings();
		sfx('click');
		setTimeout(() => (step = 0), 400);
	}
	function next() {
		if (step === steps.length - 1) return close();
		step += 1;
		sfx('click');
	}
</script>

<aside class="intro" class:show inert={!show} aria-label="how to explore">
	{#key step}
		<div class="copy" role="status">
			<h2>{steps[step].title}</h2>
			<p>{steps[step].text}</p>
		</div>
	{/key}
	<div class="foot">
		<span class="dots" aria-hidden="true">
			{#each steps as _, i (i)}<i class:on={i === step}></i>{/each}
		</span>
		<button type="button" class="skip" onclick={close}>skip</button>
		<button type="button" class="next" onclick={next}>{step === steps.length - 1 ? 'explore' : 'next'}</button>
	</div>
</aside>

<style>
	.intro {
		position: fixed;
		z-index: 52;
		right: 1.5rem;
		bottom: 9rem;
		width: 19rem;
		padding: 1rem 1.1rem 0.9rem;
		background: var(--surface-1);
		border: 1px solid var(--surface-2);
		opacity: 0;
		translate: 0 0.8rem;
		visibility: hidden;
		transition:
			opacity 0.35s ease,
			translate 0.5s cubic-bezier(0.22, 1, 0.36, 1),
			visibility 0s 0.5s;
	}

	.intro.show {
		opacity: 1;
		translate: 0 0;
		visibility: visible;
		transition:
			opacity 0.35s 1.2s ease,
			translate 0.5s 1.2s cubic-bezier(0.22, 1, 0.36, 1),
			visibility 0s 1.2s;
	}

	.copy {
		min-height: 5.6rem;
		animation: swap 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	h2 {
		margin: 0 0 0.35rem;
		font-size: 1.1rem;
	}

	p {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--ink-soft);
	}

	.foot {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin-top: 0.7rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.dots {
		display: flex;
		gap: 0.3rem;
		margin-right: auto;
	}

	.dots i {
		width: 6px;
		height: 6px;
		border-radius: 3px;
		background: var(--surface-2);
		transition:
			width 0.4s cubic-bezier(0.22, 1, 0.36, 1),
			background 0.3s ease;
	}

	.dots i.on {
		width: 18px;
		background: var(--accent-cream);
	}

	.skip {
		color: var(--ink-muted);
		transition: color 0.3s ease;
	}

	.skip:hover {
		color: var(--ink-strong);
	}

	.next {
		padding: 0.3rem 0.8rem;
		border: 1px solid var(--ink-muted);
		color: var(--ink-strong);
		transition:
			border-color 0.3s ease,
			scale 0.2s ease;
	}

	.next:hover {
		border-color: var(--ink-strong);
	}

	.next:active {
		scale: 0.95;
	}

	@keyframes swap {
		from {
			opacity: 0;
			transform: translateX(0.6rem);
		}
	}

	@media (max-width: 640px) {
		.intro {
			left: 0.75rem;
			right: 0.75rem;
			bottom: 4rem;
			width: auto;
		}
	}
</style>
