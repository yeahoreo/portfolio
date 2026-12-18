<svg
	class="slash-arrow"
	viewBox="0 0 22 16"
	fill="none"
	stroke="currentColor"
	stroke-width="1.9"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<line class="shaft" x1="1" y1="8" x2="17" y2="8" />
	<path class="arm arm-top" d="M17 8L11.4 2.6" pathLength="1" />
	<path class="arm arm-bottom" d="M17 8L11.4 13.4" pathLength="1" />
</svg>

<style>
	/* one fixed-size drawing; the slot around it grows and pushes the label */
	.slash-arrow {
		display: block;
		width: 1.1em;
		height: 0.8em;
		overflow: visible;
	}

	/* rest: a slash. hover: the slash lays down to 90 degrees and becomes the shaft */
	.shaft {
		transform-box: view-box;
		transform-origin: 9px 8px;
		transform: translateX(-4.6px) rotate(-66deg) scaleX(0.9);
		transition: transform 0.95s cubic-bezier(0.45, 0.05, 0.25, 1);
	}

	/* the head is drawn out from the tip, so it grows while the shaft is still lowering */
	.arm {
		stroke-dasharray: 1 3;
		stroke-dashoffset: 1.15;
		transition: stroke-dashoffset 0.3s cubic-bezier(0.4, 0, 0.6, 1);
	}

	:global(.slash-link:hover) .shaft,
	:global(.slash-link:focus-visible) .shaft {
		transform: translateX(0) rotate(0deg) scaleX(1);
	}

	:global(.slash-link:hover) .arm,
	:global(.slash-link:focus-visible) .arm {
		stroke-dashoffset: 0;
		transition-duration: 0.7s;
		transition-delay: 0.3s;
		transition-timing-function: cubic-bezier(0.25, 0.6, 0.3, 1);
	}
</style>
