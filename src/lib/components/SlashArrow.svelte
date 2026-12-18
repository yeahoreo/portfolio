<svg
	class="slash-arrow"
	viewBox="0 0 22 16"
	fill="none"
	stroke="currentColor"
	stroke-width="1.65"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<line class="shaft" x1="2.5" y1="8" x2="18.5" y2="8" />
	<path class="head" d="M12.5 2.75L18.5 8L12.5 13.25" />
</svg>

<style>
	.slash-arrow {
		display: block;
		width: 100%;
		height: 0.9em;
		overflow: visible;
	}

	.shaft {
		transform-box: view-box;
		transform-origin: 9.5px 8px;
		transform: translateX(-1.5px) rotate(-68deg) scaleX(0.95);
		transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.head {
		transform-box: view-box;
		transform-origin: 18.5px 8px;
		transform: translateX(-5px) scale(0.3, 0.05);
		opacity: 0;
		transition:
			transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.24s ease;
	}

	:global(.slash-link:hover) .shaft,
	:global(.slash-link:focus-visible) .shaft {
		transform: translateX(0) rotate(0deg) scaleX(1);
	}

	:global(.slash-link:hover) .head,
	:global(.slash-link:focus-visible) .head {
		transform: translateX(0) scale(1, 1);
		opacity: 1;
		transition-delay: 0.07s;
	}
</style>
