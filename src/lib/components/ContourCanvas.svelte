<script>
	import { onMount } from 'svelte';

	let canvasEl = $state(null);

	const CHARSET = ' .:+*';

	onMount(() => {
		const canvas = canvasEl;
		if (!canvas) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const cellW = 16;
		const cellH = 20;

		let width = 0;
		let height = 0;
		let cols = 0;
		let rows = 0;
		let frameId = 0;
		let startTime = performance.now();

		function resize() {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = Math.max(1, rect.width);
			height = Math.max(1, rect.height);
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.font = '12px "Space Mono", ui-monospace, monospace';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			cols = Math.ceil(width / cellW);
			rows = Math.ceil(height / cellH);
		}

		function sampleField(nx, ny, t) {
			const waveA = Math.sin(nx * 6.5 + Math.cos(ny * 3.1 + t * 0.25) * 1.4);
			const waveB = Math.cos(ny * 7.2 - Math.sin(nx * 2.8 - t * 0.2) * 1.3);
			const ridge = Math.sin((nx * 3.5 + ny * 2.5) + t * 0.12);
			return (waveA * 0.45 + waveB * 0.35 + ridge * 0.2 + 1) * 0.5;
		}

		function render(now) {
			const t = (now - startTime) * 0.001;
			ctx.clearRect(0, 0, width, height);

			for (let r = 0; r < rows; r++) {
				const ny = r / Math.max(1, rows);
				const py = r * cellH + cellH * 0.5;

				for (let c = 0; c < cols; c++) {
					const nx = c / Math.max(1, cols);
					const val = sampleField(nx, ny, t);

					// Keep only narrow contour bands so the hero stays calm and uncluttered
					const band = Math.abs(((val * 5.2) % 1) - 0.5);
					if (band > 0.11) continue;

					const intensity = 1 - band / 0.11;
					const charIdx = Math.min(
						CHARSET.length - 1,
						Math.max(1, Math.floor(intensity * CHARSET.length))
					);
					const ch = CHARSET[charIdx];

					const alpha = (0.08 + intensity * 0.22).toFixed(3);
					ctx.fillStyle = `hsla(220, 22%, 68%, ${alpha})`;
					ctx.fillText(ch, c * cellW + cellW * 0.5, py);
				}
			}

			if (!reducedMotion) {
				frameId = requestAnimationFrame(render);
			}
		}

		resize();
		render(performance.now());

		window.addEventListener('resize', resize);
		return () => {
			cancelAnimationFrame(frameId);
			window.removeEventListener('resize', resize);
		};
	});
</script>

<canvas bind:this={canvasEl} class="contour-bg" aria-hidden="true"></canvas>

<style>
	.contour-bg {
		position: fixed;
		inset: 0;
		width: 100vw;
		height: 100vh;
		pointer-events: none;
		z-index: 0;
	}
</style>
