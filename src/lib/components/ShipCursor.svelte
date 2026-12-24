<script>
	import { onMount } from 'svelte';
	import { sky } from '$lib/sky.svelte.js';
	import { settings } from '$lib/settings.svelte.js';

	let canvas;
	let fine = $state(false);

	// hide the system cursor only while the ship is the cursor
	$effect(() => {
		document.documentElement.classList.toggle('ship', sky.ship && fine && settings.ship);
		return () => document.documentElement.classList.remove('ship');
	});

	onMount(() => {
		fine = window.matchMedia('(pointer: fine)').matches;
		if (!fine) return;

		const ctx = canvas.getContext('2d');
		const css = getComputedStyle(document.documentElement);
		const tok = (n) => css.getPropertyValue(n).trim();
		const C = { ink: tok('--ink-strong'), cream: tok('--accent-cream'), clay: tok('--accent-clay'), bg: tok('--surface-0') };

		let W = 0;
		let H = 0;
		let dpr = 1;
		const resize = () => {
			W = window.innerWidth;
			H = window.innerHeight;
			dpr = Math.min(1.25, window.devicePixelRatio || 1);
			canvas.width = W * dpr;
			canvas.height = H * dpr;
		};
		resize();
		window.addEventListener('resize', resize);

		let tx = -100;
		let ty = -100;
		let x = -100;
		let y = -100;
		let ang = -Math.PI / 2; // nose up until it has somewhere to go
		let seen = false;
		let alpha = 0;
		let want = 0;
		let scale = 1;
		let wantScale = 1;
		let trail = [];
		let pulses = [];

		const onMove = (ev) => {
			tx = ev.clientX;
			ty = ev.clientY;
			if (!seen) {
				x = tx;
				y = ty;
				seen = true;
			}
			want = 1;
			wantScale = ev.target.closest?.('a, button, [role="button"]') ? 1.28 : 1;
		};
		const onLeave = () => (want = 0);
		const onDown = (ev) => pulses.push({ x: ev.clientX, y: ev.clientY, age: 0 });
		window.addEventListener('pointermove', onMove, { passive: true });
		window.addEventListener('pointerdown', onDown, { passive: true });
		document.addEventListener('pointerleave', onLeave);

		let id = 0;
		let last = performance.now();
		let drawn = ''; // what was last painted, so a resting ship costs nothing

		function ship(len) {
			ctx.save();
			ctx.translate(x, y);
			ctx.rotate(ang + Math.PI / 2);
			ctx.scale(scale, scale);
			ctx.lineJoin = 'round';
			ctx.lineCap = 'round';

			if (len > 0.5) {
				ctx.strokeStyle = C.clay;
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				ctx.moveTo(-2.2, 6);
				ctx.lineTo(-2.2, 6 + len);
				ctx.moveTo(2.2, 6);
				ctx.lineTo(2.2, 6 + len * 0.8);
				ctx.stroke();
			}

			ctx.beginPath();
			ctx.moveTo(0, -11);
			ctx.lineTo(6.5, 8);
			ctx.lineTo(0, 4.6);
			ctx.lineTo(-6.5, 8);
			ctx.closePath();
			ctx.fillStyle = C.bg;
			ctx.fill();
			ctx.strokeStyle = C.ink;
			ctx.lineWidth = 1.3;
			ctx.stroke();

			ctx.beginPath();
			ctx.arc(0, -1.5, 1.5, 0, 6.283);
			ctx.fillStyle = C.cream;
			ctx.fill();
			ctx.restore();
		}

		const tick = (now) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;

			if (sky.ship && settings.ship && !document.hidden) {
				const px = x;
				const py = y;
				const k = 1 - Math.exp(-dt / 0.05);
				x += (tx - x) * k;
				y += (ty - y) * k;
				const vx = (x - px) / (dt || 1);
				const vy = (y - py) / (dt || 1);
				const speed = Math.hypot(vx, vy);

				if (speed > 60) {
					const target = Math.atan2(vy, vx);
					let d = target - ang;
					d = Math.atan2(Math.sin(d), Math.cos(d)); // shortest way round
					ang += d * (1 - Math.exp(-dt / 0.09));
				}
				alpha += (want - alpha) * (1 - Math.exp(-dt / 0.2));
				scale += (wantScale - scale) * (1 - Math.exp(-dt / 0.12));

				if (speed > 25) trail.push({ x, y, age: 0 });
				for (const p of trail) p.age += dt;
				trail = trail.filter((p) => p.age < 0.7);
				for (const p of pulses) p.age += dt;
				pulses = pulses.filter((p) => p.age < 0.55);

				const state = `${x.toFixed(1)},${y.toFixed(1)},${ang.toFixed(2)},${alpha.toFixed(2)},${scale.toFixed(2)},${sky.warp.toFixed(2)},${sky.bhOn > 0.5}`;
				if (state === drawn && !trail.length && !pulses.length) {
					id = requestAnimationFrame(tick);
					return;
				}
				drawn = state;

				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
				ctx.globalAlpha = alpha;

				ctx.fillStyle = C.ink;
				for (const p of trail) {
					ctx.globalAlpha = alpha * 0.45 * (1 - p.age / 0.7);
					ctx.beginPath();
					ctx.arc(p.x, p.y, 1.1 * (1 - p.age / 1.1), 0, 6.283);
					ctx.fill();
				}

				ctx.strokeStyle = C.cream;
				ctx.lineWidth = 1;
				for (const p of pulses) {
					const t = p.age / 0.55;
					ctx.globalAlpha = (1 - t) * 0.7;
					ctx.beginPath();
					ctx.arc(p.x, p.y, 6 + t * 26, 0, 6.283);
					ctx.stroke();
				}

				ctx.globalAlpha = alpha;
				const flame = Math.min(12, speed / 90) + sky.warp * 16;

				// near the black hole the ship is drawn toward it, stretched and dimmed
				const rx0 = x;
				const ry0 = y;
				const a0 = ang;
				const scale0 = scale;
				if (sky.bhOn > 0.5) {
					const dx = sky.bhX - x;
					const dy = sky.bhY - y;
					const d = Math.hypot(dx, dy);
					if (d < 190) {
						const f = 1 - d / 190;
						x += dx * f * f * 0.42;
						y += dy * f * f * 0.42;
						let da = Math.atan2(dy, dx) - ang;
						da = Math.atan2(Math.sin(da), Math.cos(da));
						ang += da * f * 0.6;
						scale = scale * (1 - f * 0.35);
						ctx.globalAlpha = alpha * (1 - f * 0.45);
					}
				}
				ship(flame);
				x = rx0;
				y = ry0;
				ang = a0;
				scale = scale0;
				ctx.globalAlpha = 1;
			} else {
				drawn = '';
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, W, H);
			}
			id = requestAnimationFrame(tick);
		};
		id = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(id);
			window.removeEventListener('resize', resize);
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerdown', onDown);
			document.removeEventListener('pointerleave', onLeave);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: fixed;
		inset: 0;
		z-index: 60;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	:global(html.ship),
	:global(html.ship *) {
		cursor: none !important;
		user-select: none;
	}
</style>
