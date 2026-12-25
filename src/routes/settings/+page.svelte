<script>
	import { settings, saveSettings } from '$lib/settings.svelte.js';
	import { setSound, sfx } from '$lib/audio.js';

	let cleared = $state(false);

	const switches = [
		{ key: 'ship', title: 'ship cursor', note: 'your pointer becomes a small ship on space pages.' },
		{ key: 'comets', title: 'comets and shooting stars', note: 'things passing by in the background.' },
		{ key: 'nebula', title: 'nebula', note: 'the dotted clouds behind the stars.' },
		{ key: 'calm', title: 'calm mode', note: 'stop orbits, spinning and passing objects.' }
	];
	const modes = [
		{ id: 'auto', note: 'drops extras only if your device struggles.' },
		{ id: 'high', note: 'everything on, always.' },
		{ id: 'low', note: 'no belt, dust or art animation. smoothest.' }
	];

	function toggle(key) {
		settings[key] = !settings[key];
		saveSettings();
		sfx('click');
	}
	function toggleSound() {
		settings.sound = !settings.sound;
		setSound(settings.sound, settings.volume);
		saveSettings();
		sfx('open');
	}
	function volume(ev) {
		settings.volume = Number(ev.currentTarget.value);
		setSound(settings.sound, settings.volume);
		saveSettings();
	}
	function mode(id) {
		settings.perf = id;
		saveSettings();
		sfx('click');
	}
	function clearLog() {
		try {
			localStorage.removeItem('oreo-found');
		} catch {
			// nothing stored
		}
		cleared = true;
	}
</script>

<main class="column">
	<h1>control panel</h1>

	<section>
		<h2>sound</h2>
		<button class="row" type="button" role="switch" aria-checked={settings.sound} onclick={toggleSound}>
			<span class="text"><strong>sound</strong><span>a low space hum and small interface tones.</span></span>
			<i class="switch"></i>
		</button>
		<label class="row" class:dim={!settings.sound}>
			<span class="text"><strong>volume</strong></span>
			<input type="range" min="0" max="1" step="0.05" value={settings.volume} oninput={volume} />
		</label>
	</section>

	<section>
		<h2>performance</h2>
		<div class="seg" role="radiogroup" aria-label="performance mode" style:--at={modes.findIndex((m) => m.id === settings.perf)}>
			<span class="pill"></span>
			{#each modes as m (m.id)}
				<button type="button" role="radio" aria-checked={settings.perf === m.id} onclick={() => mode(m.id)}>{m.id}</button>
			{/each}
		</div>
		<p class="hintline">{modes.find((m) => m.id === settings.perf)?.note}</p>
	</section>

	<section>
		<h2>space</h2>
		{#each switches as s (s.key)}
			<button class="row" type="button" role="switch" aria-checked={settings[s.key]} onclick={() => toggle(s.key)}>
				<span class="text"><strong>{s.title}</strong><span>{s.note}</span></span>
				<i class="switch"></i>
			</button>
		{/each}
		<button class="row" type="button" onclick={() => toggle('seenIntro')}>
			<span class="text"><strong>welcome tour</strong><span>show the three tips again.</span></span>
			<span class="act">{settings.seenIntro ? 'replay' : 'will show'}</span>
		</button>
		<button class="row" type="button" onclick={clearLog}>
			<span class="text"><strong>reset discovery log</strong><span>forget everything you have found.</span></span>
			<span class="act">{cleared ? 'cleared' : 'reset'}</span>
		</button>
	</section>
</main>

<style>
	.column {
		width: 100%;
		max-width: 40rem;
		margin: 0 auto 6rem;
		padding: 0 var(--gutter-narrow);
	}

	section {
		margin-bottom: 2.5rem;
	}

	h2 {
		margin: 0 0 0.75rem;
		font-size: 1.3rem;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		width: 100%;
		text-align: left;
		padding: 0.95rem 0;
		border-top: 1px solid var(--surface-2);
		cursor: pointer;
	}

	.row:last-child {
		border-bottom: 1px solid var(--surface-2);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		transition: translate 0.3s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.row:hover .text,
	.row:focus-visible .text {
		translate: 4px 0;
	}

	strong {
		font-family: var(--font-mono);
		font-weight: 400;
		color: var(--ink-strong);
	}

	.text span,
	.hintline {
		font-size: 0.92rem;
		color: var(--ink-soft);
	}

	.switch {
		position: relative;
		flex-shrink: 0;
		width: 2.6rem;
		height: 1.5rem;
		border: 1px solid var(--ink-muted);
		border-radius: 1rem;
		transition:
			background 0.3s ease,
			border-color 0.3s ease;
	}

	.switch::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: calc(1.5rem - 8px);
		height: calc(1.5rem - 8px);
		border-radius: 50%;
		background: var(--ink-soft);
		transition:
			translate 0.35s cubic-bezier(0.3, 1.4, 0.5, 1),
			background 0.3s ease;
	}

	[aria-checked='true'] .switch {
		background: var(--accent-cream);
		border-color: var(--accent-cream);
	}

	[aria-checked='true'] .switch::after {
		translate: 1.1rem 0;
		background: var(--surface-0);
	}

	input[type='range'] {
		width: 11rem;
		accent-color: var(--accent-cream);
	}

	.dim {
		opacity: 0.45;
	}

	.seg {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border: 1px solid var(--surface-2);
		padding: 3px;
		font-family: var(--font-mono);
	}

	.pill {
		position: absolute;
		top: 3px;
		bottom: 3px;
		left: 3px;
		width: calc((100% - 6px) / 3);
		background: var(--surface-2);
		translate: calc(var(--at) * 100%) 0;
		transition: translate 0.4s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.seg button {
		position: relative;
		padding: 0.6rem;
		color: var(--ink-soft);
		transition: color 0.3s ease;
	}

	.seg button:hover,
	.seg button[aria-checked='true'] {
		color: var(--ink-strong);
	}

	.act {
		font-family: var(--font-mono);
		color: var(--ink-soft);
	}
</style>
