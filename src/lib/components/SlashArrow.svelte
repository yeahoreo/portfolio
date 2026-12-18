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
	<!-- the slash is one stick standing on its foot. on hover it tips over onto its
	     side, and the two arms folded along it swing open into the arrowhead -->
	<g class="stick">
		<line x1="1" y1="8" x2="17" y2="8" />
		<line class="arm up" x1="17" y1="8" x2="9.3" y2="8" />
		<line class="arm down" x1="17" y1="8" x2="9.3" y2="8" />
	</g>
</svg>

<style>
	.slash-arrow {
		display: block;
		width: 1.1em;
		height: 0.8em;
		overflow: visible;
	}

	.stick,
	.arm {
		transform-box: view-box;
	}

	/* rest: a slash, pivoting on its bottom foot */
	.stick {
		transform-origin: 1px 8px;
		transform: translate(0.4px, 6.6px) rotate(-66deg) scaleX(0.9);
		transition: transform 0.3s cubic-bezier(0.4, 0, 0.6, 1);
	}

	/* folded onto the stick, so at rest they are invisible */
	.arm {
		transform-origin: 17px 8px;
		transition: transform 0.24s cubic-bezier(0.4, 0, 0.6, 1);
	}

	/* the tip-over lands with a small spring, then settles flat */
	:global(.slash-link:hover) .stick,
	:global(.slash-link:focus-visible) .stick {
		transform: translate(0, 0) rotate(0deg) scaleX(1);
		transition: transform 0.46s cubic-bezier(0.3, 1.45, 0.5, 1);
	}

	:global(.slash-link:hover) .arm.up,
	:global(.slash-link:focus-visible) .arm.up {
		transform: rotate(44deg);
	}

	:global(.slash-link:hover) .arm.down,
	:global(.slash-link:focus-visible) .arm.down {
		transform: rotate(-44deg);
	}

	:global(.slash-link:hover) .arm,
	:global(.slash-link:focus-visible) .arm {
		transition: transform 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.1s;
	}
</style>
