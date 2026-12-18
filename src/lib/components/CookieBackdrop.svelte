<!-- a huge embossed cookie sitting half off the right edge of the home page -->
<div class="backdrop" aria-hidden="true">
	<svg viewBox="0 0 200 200" fill="none">
		<circle class="edge" cx="100" cy="100" r="98" pathLength="1" />
		<circle class="edge inner" cx="100" cy="100" r="88" pathLength="1" />
		<circle class="ring" cx="100" cy="100" r="68" />
		<circle class="ring fine" cx="100" cy="100" r="44" />
		<circle class="fill" cx="100" cy="100" r="19" />
	</svg>
</div>

<style>
	.backdrop {
		position: fixed;
		z-index: 0;
		top: 50%;
		right: -32vmin;
		width: 112vmin;
		height: 112vmin;
		translate: 0 -50%;
		pointer-events: none;
		color: var(--ink-muted);
	}

	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.edge,
	.ring {
		stroke: currentColor;
		stroke-width: 0.35;
		opacity: 0.55;
	}

	.edge {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 2.2s 0.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	.edge.inner {
		animation-delay: 0.4s;
		opacity: 0.35;
	}

	/* the embossed dots; the only thing that moves, very slowly */
	.ring {
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-dasharray: 0.01 5.4;
		opacity: 0.5;
		transform-origin: 100px 100px;
		animation: turn 240s linear infinite;
	}

	.ring.fine {
		stroke-width: 1.2;
		stroke-dasharray: 0.01 4.1;
		animation-duration: 180s;
		animation-direction: reverse;
	}

	.fill {
		fill: var(--accent-cream);
		opacity: 0.07;
	}

	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 760px) {
		.backdrop {
			right: -48vmin;
			opacity: 0.7;
		}
	}
</style>
