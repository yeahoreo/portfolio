<script>
	import { onMount } from 'svelte';
	import { sky } from '$lib/sky.svelte.js';

	// a flat, layered sun: rays, turning dot rings, a boiling halftone surface, drifting
	// sunspots and the odd flare. no glows or gradients, depth comes from the layers.
	// size = the box it sits in (px), bright = 0..1 (dim on the home view)
	let { size = 100, bright = 1 } = $props();

	let canvas;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const css = getComputedStyle(document.documentElement);
		const tok = (n) => css.getPropertyValue(n).trim();
		const C = { cream: tok('--accent-cream'), gold: tok('--accent-gold'), clay: tok('--accent-clay'), ink: tok('--ink-strong'), soft: tok('--ink-soft'), bg: tok('--surface-0') };
		const TAU = Math.PI * 2;

		const hash = (i, j) => {
			let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
			h = Math.imul(h ^ (h >>> 13), 1274126177);
			return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
		};
		const noise = (x, y) => {
			const xi = Math.floor(x);
			const yi = Math.floor(y);
			const u = (x - xi) ** 2 * (3 - 2 * (x - xi));
			const v = (y - yi) ** 2 * (3 - 2 * (y - yi));
			const a = hash(xi, yi);
			const b = hash(xi + 1, yi);
			const c = hash(xi, yi + 1);
			const d = hash(xi + 1, yi + 1);
			return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
		};

		// hex grid in a unit disc, used for the surface texture
		const grid = [];
		const sp = 0.105;
		for (let row = -11; row <= 11; row++) {
			for (let col = -11; col <= 11; col++) {
				const x = col * sp + (Math.abs(row) % 2) * (sp / 2);
				const y = row * sp * 0.866;
				const d = Math.hypot(x, y);
				if (d < 0.985) grid.push({ x, y, d });
			}
		}
		const spots = [
			{ lat: 0.28, lon: 0.4, s: 0.11 },
			{ lat: -0.35, lon: 2.6, s: 0.08 },
			{ lat: 0.05, lon: 4.3, s: 0.06 }
		];
		let flares = [];
		let nextFlare = 0.8;

		function draw(t, dt) {
			const S = Math.max(8, size);
			const box = S * 1.6;
			const dpr = Math.min(1.25, window.devicePixelRatio || 1);
			const px = Math.round(box * dpr);
			if (canvas.width !== px) {
				canvas.width = px;
				canvas.height = px;
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, box, box);
			ctx.translate(box / 2, box / 2);
			const R = S * 0.31;
			const k = Math.max(0.6, R / 34); // line and dot weight follows the size

			// thin rays that breathe and slowly turn
			ctx.strokeStyle = C.gold;
			ctx.lineCap = 'round';
			ctx.lineWidth = 0.9 * k;
			for (let i = 0; i < 90; i++) {
				const a = (i / 90) * TAU + t * 0.03;
				const n = noise(i * 0.7, t * 0.5);
				const r0 = R * 1.1;
				const r1 = r0 + R * (0.06 + n * n * 0.55);
				ctx.globalAlpha = (0.14 + n * 0.3) * bright;
				ctx.beginPath();
				ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
				ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
				ctx.stroke();
			}

			// three rings of dots, each turning its own way
			for (const [rm, count, speed, dot, alpha] of [
				[1.34, 46, 0.09, 1.25, 0.6],
				[1.74, 84, -0.05, 0.9, 0.38],
				[2.3, 130, 0.025, 0.7, 0.22]
			]) {
				ctx.fillStyle = C.cream;
				for (let i = 0; i < count; i++) {
					const a = (i / count) * TAU + t * speed;
					ctx.globalAlpha = alpha * (0.6 + 0.4 * Math.sin(a * 3 + t)) * (0.5 + 0.5 * bright);
					ctx.beginPath();
					ctx.arc(Math.cos(a) * R * rm, Math.sin(a) * R * rm, dot * k * 0.8, 0, TAU);
					ctx.fill();
				}
			}

			// flares: loops that lift off the edge and fall back
			nextFlare -= dt;
			if (nextFlare <= 0 && flares.length < 3) {
				flares.push({ a: Math.random() * TAU, w: 0.2 + Math.random() * 0.35, h: 0.25 + Math.random() * 0.55, age: 0, life: 2.4 + Math.random() * 2 });
				nextFlare = 1.2 + Math.random() * 2.5;
			}
			flares = flares.filter((f) => (f.age += dt) < f.life);
			ctx.strokeStyle = C.gold;
			for (const f of flares) {
				const p = f.age / f.life;
				const lift = Math.sin(Math.PI * p);
				const a0 = f.a - f.w / 2;
				const a1 = f.a + f.w / 2;
				const out = R * (1 + f.h * lift * 1.7);
				for (const [wm, om] of [
					[1.5, 1],
					[0.8, 0.86]
				]) {
					ctx.globalAlpha = lift * 0.85 * bright;
					ctx.lineWidth = wm * k;
					ctx.beginPath();
					ctx.moveTo(Math.cos(a0) * R, Math.sin(a0) * R);
					ctx.bezierCurveTo(Math.cos(a0 - 0.1) * out * om, Math.sin(a0 - 0.1) * out * om, Math.cos(a1 + 0.1) * out * om, Math.sin(a1 + 0.1) * out * om, Math.cos(a1) * R, Math.sin(a1) * R);
					ctx.stroke();
				}
			}

			// the body
			ctx.globalAlpha = 1;
			ctx.fillStyle = C.bg;
			ctx.beginPath();
			ctx.arc(0, 0, R, 0, TAU);
			ctx.fill();
			ctx.globalAlpha = 0.14 + 0.86 * bright;
			ctx.fillStyle = C.cream;
			ctx.fill();

			ctx.save();
			ctx.beginPath();
			ctx.arc(0, 0, R, 0, TAU);
			ctx.clip();

			// boiling granules, then a halftone rim that darkens toward the edge
			for (const g of grid) {
				const n = noise(g.x * 5.5 + t * 0.35, g.y * 5.5 - t * 0.22) * 0.65 + noise(g.x * 11 - t * 0.6, g.y * 11 + t * 0.4) * 0.35;
				const rim = Math.max(0, (g.d - 0.45) / 0.55);
				const granule = Math.max(0, n - 0.42) * 1.9;
				if (granule > 0.04) {
					ctx.fillStyle = C.gold;
					ctx.globalAlpha = (0.35 + granule * 0.5) * bright;
					ctx.beginPath();
					ctx.arc(g.x * R, g.y * R, granule * R * sp * 0.75, 0, TAU);
					ctx.fill();
				}
				if (rim > 0.02) {
					ctx.fillStyle = C.clay;
					ctx.globalAlpha = 0.8 * bright;
					ctx.beginPath();
					ctx.arc(g.x * R, g.y * R, rim * rim * R * sp * 0.72, 0, TAU);
					ctx.fill();
				}
			}

			// sunspots carried round by rotation, squashed as they near the edge
			for (const s of spots) {
				const lon = s.lon + t * 0.11;
				const face = Math.cos(lon);
				if (face <= 0.05) continue;
				const x = Math.sin(lon) * Math.cos(s.lat) * R;
				const y = Math.sin(s.lat) * R;
				ctx.globalAlpha = 0.75 * bright;
				ctx.fillStyle = C.clay;
				ctx.beginPath();
				ctx.ellipse(x, y, s.s * R * face, s.s * R * 0.8, 0, 0, TAU);
				ctx.fill();
				ctx.fillStyle = C.bg;
				ctx.beginPath();
				ctx.ellipse(x, y, s.s * R * face * 0.45, s.s * R * 0.36, 0, 0, TAU);
				ctx.fill();
			}
			ctx.restore();

			ctx.globalAlpha = 0.9;
			ctx.strokeStyle = C.ink;
			ctx.lineWidth = 1.1;
			ctx.beginPath();
			ctx.arc(0, 0, R, 0, TAU);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}

		let id = 0;
		let last = performance.now();
		let clock = 0;
		const tick = (now) => {
			// the sun moves slowly, 30 frames a second is plenty
			if (sky.covered || now - last < (sky.lite ? 90 : 40)) {
				id = requestAnimationFrame(tick);
				return;
			}
			const dt = Math.min(0.08, (now - last) / 1000);
			last = now;
			if (!document.hidden) {
				clock += reduced ? 0 : dt;
				draw(clock, reduced ? 0 : dt);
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
		left: -30%;
		top: -30%;
		width: 160%;
		height: 160%;
		pointer-events: none;
	}
</style>
