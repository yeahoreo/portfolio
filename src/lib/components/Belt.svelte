<script>
	import { onMount } from 'svelte';
	import { sky } from '$lib/sky.svelte.js';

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
		let key = '';
		const tick = (now) => {
			id = requestAnimationFrame(tick);
			const next = `${cx | 0},${cy | 0},${rx | 0},${ry | 0},${width},${height}`;
			// redraw at once if the view moved, otherwise the slow drift only needs ~24 fps
			if (next === key && now - last < (sky.lite ? 80 : 40)) return;
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			key = next;
			if (document.hidden || width <= 0) return;
			if (!reduced) t += dt;
			const w = Math.round(width);
			const h = Math.round(height);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			ctx.clearRect(0, 0, width, height);
			const tones = [new Path2D(), new Path2D()];
			const lit = new Path2D();
			for (const k of rocks) {
				const a = k.a + t * k.speed;
				const sn = Math.sin(a);
				const x = cx + Math.cos(a) * rx * (1 + k.off);
				const y = cy + sn * ry * (1 + k.off);
				if (x < -10 || y < -10 || x > width + 10 || y > height + 10) continue;
				// rocks on the near side of the ellipse are a touch bigger: depth
				const s = k.size * scale * (1 + sn * 0.3);
				const path = tones[k.tone ? 1 : 0];
				if (s < 1.2) {
					path.rect(x - s, y - s, s * 1.8, s * 1.8);
					continue;
				}
				for (let i = 0; i < 6; i++) {
					const q = (i / 6) * Math.PI * 2 + t * k.spin;
					const px = x + Math.cos(q) * s * k.pts[i];
					const py = y + Math.sin(q) * s * k.pts[i];
					if (i) path.lineTo(px, py);
					else path.moveTo(px, py);
				}
				path.closePath();
				if (s > 1.7) {
					const sun = Math.atan2(cy - y, cx - x);
					lit.moveTo(x + Math.cos(sun - 0.8) * s * 0.75, y + Math.sin(sun - 0.8) * s * 0.75);
					lit.arc(x, y, s * 0.75, sun - 0.8, sun + 0.8);
				}
			}
			ctx.globalAlpha = 0.8;
			ctx.fillStyle = C.rock;
			ctx.fill(tones[0]);
			ctx.fillStyle = C.rock2;
			ctx.fill(tones[1]);
			ctx.globalAlpha = 0.6;
			ctx.strokeStyle = C.lit;
			ctx.lineWidth = 0.8;
			ctx.stroke(lit);
			ctx.globalAlpha = 1;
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
