<script>
	import { onMount } from 'svelte';

	// a belt of small tumbling rocks on one orbit, lit on the side facing the sun
	let { cx = 0, cy = 0, rx = 100, ry = 50, width = 0, height = 0, scale = 1 } = $props();

	let canvas;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const css = getComputedStyle(document.documentElement);
		const tok = (n) => css.getPropertyValue(n).trim();
		const C = { rock: tok('--ink-muted'), rock2: tok('--ink-soft'), lit: tok('--accent-cream') };

		let seed = 5;
		const r = () => ((seed = (Math.imul(seed, 48271) >>> 0) % 2147483647) / 2147483647);
		const rocks = Array.from({ length: 230 }, () => {
			const big = r() < 0.07;
			return {
				a: r() * Math.PI * 2,
				off: (r() - 0.5) * (r() * 0.16),
				size: big ? 2.6 + r() * 2 : 0.6 + r() * 1.4,
				spin: (r() - 0.5) * 2.4,
				speed: 0.012 + r() * 0.012,
				tone: r() < 0.3,
				pts: Array.from({ length: 6 }, () => 0.6 + r() * 0.6)
			};
		});

		let id = 0;
		let last = performance.now();
		let t = 0;
		const tick = (now) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!document.hidden && width > 0) {
				if (!reduced) t += dt;
				const dpr = Math.min(2, window.devicePixelRatio || 1);
				const w = Math.round(width * dpr);
				const h = Math.round(height * dpr);
				if (canvas.width !== w || canvas.height !== h) {
					canvas.width = w;
					canvas.height = h;
				}
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, width, height);
				for (const k of rocks) {
					const a = k.a + t * k.speed;
					const x = cx + Math.cos(a) * rx * (1 + k.off);
					const y = cy + Math.sin(a) * ry * (1 + k.off);
					if (x < -10 || y < -10 || x > width + 10 || y > height + 10) continue;
					// rocks on the near side of the ellipse are a touch bigger: depth
					const s = k.size * scale * (1 + Math.sin(a) * 0.3);
					ctx.globalAlpha = 0.55 + 0.35 * (Math.sin(a) * 0.5 + 0.5);
					ctx.fillStyle = k.tone ? C.rock2 : C.rock;
					ctx.beginPath();
					for (let i = 0; i < 6; i++) {
						const q = (i / 6) * Math.PI * 2 + t * k.spin;
						const px = x + Math.cos(q) * s * k.pts[i];
						const py = y + Math.sin(q) * s * k.pts[i];
						if (i) ctx.lineTo(px, py);
						else ctx.moveTo(px, py);
					}
					ctx.closePath();
					ctx.fill();
					if (s > 1.7) {
						const sun = Math.atan2(cy - y, cx - x);
						ctx.globalAlpha = 0.6;
						ctx.strokeStyle = C.lit;
						ctx.lineWidth = 0.8;
						ctx.beginPath();
						ctx.arc(x, y, s * 0.75, sun - 0.8, sun + 0.8);
						ctx.stroke();
					}
				}
				ctx.globalAlpha = 1;
			}
			id = requestAnimationFrame(tick);
		};
		id = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(id);
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
