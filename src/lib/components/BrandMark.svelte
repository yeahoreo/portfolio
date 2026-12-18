<script>
	let { animated = false } = $props();
</script>

<!-- a cookie: an outer edge, the dotted embossed ring that turns, and the cream filling -->
<svg class="mark" class:animated viewBox="0 0 40 40" fill="none" aria-hidden="true">
	<circle class="edge" cx="20" cy="20" r="17" pathLength="1" stroke="var(--ink-strong)" stroke-width="1.6" />
	<circle
		class="ring"
		cx="20"
		cy="20"
		r="11.5"
		stroke="var(--ink-soft)"
		stroke-width="1.6"
		stroke-linecap="round"
		stroke-dasharray="0.1 3.2"
	/>
	<circle class="core" cx="20" cy="20" r="4.6" fill="var(--accent-cream)" />
</svg>

<style>
	.mark {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.ring,
	.core {
		transform-box: fill-box;
		transform-origin: center;
	}

	/* hovering anything named .brand (or the mark itself) gives the ring a quarter turn */
	.ring {
		transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
	}

	:global(.brand:hover) .ring,
	:global(.brand:focus-visible) .ring {
		transform: rotate(60deg);
	}

	.animated .edge {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	.animated .core {
		transform: scale(0);
		animation: pop 0.5s 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes pop {
		to {
			transform: scale(1);
		}
	}
</style>
