<script>
	let { animated = false } = $props();
</script>

<svg
	class="mark"
	class:animated
	viewBox="0 0 40 40"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	aria-hidden="true"
>
	<rect class="frame" x="6" y="6" width="28" height="28" stroke="var(--ink-strong)" stroke-width="2" />
	<line
		class="slash"
		x1="6"
		y1="34"
		x2="34"
		y2="6"
		stroke="var(--accent-cyan)"
		stroke-width="2.2"
	/>
	<rect class="core" x="15" y="15" width="10" height="10" fill="var(--accent-violet)" />
</svg>

<style>
	.mark {
		display: block;
		width: 100%;
		height: 100%;
	}

	.animated .frame {
		stroke-dasharray: 112;
		stroke-dashoffset: 112;
		animation: draw 0.6s ease forwards;
	}

	.animated .slash {
		stroke-dasharray: 42;
		stroke-dashoffset: 42;
		animation: draw 0.45s 0.25s ease forwards;
	}

	.animated .core {
		transform-origin: center;
		transform: scale(0);
		animation: pop 0.35s 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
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
