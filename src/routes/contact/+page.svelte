<script>
	import { siteConfig } from '$lib/data/site.js';
	import Glyph from '$lib/components/Glyph.svelte';
	import Icon from '$lib/components/Icon.svelte';

	let email = $state('');
	let copiedField = $state('');
	let phase = $state('idle'); // idle | sending | sent
	let note = $state('');
	let name = $state('');
	let replyTo = $state('');
	let message = $state('');

	// assembled at runtime so the static html never holds a plain mailto string
	$effect(() => {
		email = siteConfig.emailParts.join('@');
	});

	const bars = Array.from({ length: 40 }, (_, i) => ({
		h: 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)),
		d: (i * 0.13) % 2.4
	}));

	async function copyValue(value, field) {
		if (!value || !navigator.clipboard) return;
		await navigator.clipboard.writeText(value);
		copiedField = field;
		setTimeout(() => {
			if (copiedField === field) copiedField = '';
		}, 1200);
	}

	// a transmission: the waveform spikes, a pulse crosses the panel, then your mail app opens
	// with the message ready to send. (a static site cannot send mail silently.)
	function transmit(ev) {
		ev.preventDefault();
		if (phase === 'sending') return;
		phase = 'sending';
		note = 'transmitting...';
		const body = `${message}\n\n${name}${replyTo ? ` (${replyTo})` : ''}`;
		setTimeout(() => {
			phase = 'sent';
			note = 'signal sent. your email app should open with the message ready. if nothing happens, copy my email below.';
			window.location.href = `mailto:${email}?subject=${encodeURIComponent(`hello from ${name || 'the void'}`)}&body=${encodeURIComponent(body)}`;
		}, 1100);
	}

	function reset() {
		phase = 'idle';
		note = '';
	}
</script>

<main class="column">
	<h1>contact</h1>
	<p class="soft">open a channel. say hi, ask about a project, or just wave.</p>

	<section class="radio" class:sending={phase === 'sending'} class:sent={phase === 'sent'} aria-label="radio">
		<div class="readout">
			<span class="mono">channel 01</span>
			<span class="mono state">{phase === 'idle' ? 'listening' : phase === 'sending' ? 'transmitting' : 'signal sent'}</span>
		</div>

		<div class="wave" aria-hidden="true">
			{#each bars as b, i (i)}
				<i style:--h={b.h} style:--d="{b.d}s"></i>
			{/each}
			<span class="pulse"></span>
		</div>

		<form class="contact-form" onsubmit={transmit}>
			<input type="text" name="name" placeholder="name" aria-label="name" bind:value={name} required disabled={phase === 'sending'} />
			<input type="email" name="email" placeholder="your email (optional)" aria-label="your email (optional)" bind:value={replyTo} disabled={phase === 'sending'} />
			<textarea name="message" rows="5" placeholder="your message..." aria-label="your message" bind:value={message} required disabled={phase === 'sending'}></textarea>
			<button type="submit" disabled={phase === 'sending'}>
				<span>{phase === 'sending' ? 'transmitting...' : 'transmit'}</span>{#if phase !== 'sending'}<Glyph glyph="->" />{/if}
			</button>
		</form>

		{#if note}
			<p class="feedback muted" role="status">
				{note}
				{#if phase === 'sent'}<button type="button" class="again" onclick={reset}>send another</button>{/if}
			</p>
		{/if}
	</section>

	<div class="contact-rows">
		<div class="info-row">
			<Icon name="mail" size="1.05em" />
			<span>email</span>
			<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
			<a class="ext-link" href={email ? `mailto:${email}` : undefined}>
				<span>{email || 'loading...'}</span>
				<Glyph glyph="/>" />
			</a>
			<button class="copy-btn" type="button" onclick={() => copyValue(email, 'email')} aria-label="copy email">
				<Icon name={copiedField === 'email' ? 'check' : 'copy'} size="1em" />
			</button>
		</div>

		<div class="info-row">
			<Icon name="terminal" size="1.05em" />
			<span>discord</span>
			<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
			<span>{siteConfig.discordHandle}</span>
			<button class="copy-btn" type="button" onclick={() => copyValue(siteConfig.discordHandle, 'discord')} aria-label="copy discord handle">
				<Icon name={copiedField === 'discord' ? 'check' : 'copy'} size="1em" />
			</button>
		</div>
	</div>
</main>

<style>
	.column {
		width: 100%;
		max-width: var(--reading-width);
		margin: 0 auto 8rem;
		padding: 0 var(--gutter-narrow);
	}

	.soft {
		color: var(--ink-soft);
	}

	.radio {
		position: relative;
		margin: 2rem 0 2.5rem;
		padding: 1.25rem 1.4rem 1.4rem;
		background: color-mix(in srgb, var(--surface-1) 82%, transparent);
		border: 1px solid var(--surface-2);
		transition: border-color 0.5s ease;
	}

	.radio.sending,
	.radio.sent {
		border-color: color-mix(in srgb, var(--accent-cream) 40%, var(--surface-2));
	}

	.readout {
		display: flex;
		justify-content: space-between;
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	.state {
		color: var(--ink-soft);
		transition: color 0.4s ease;
	}

	.radio.sending .state,
	.radio.sent .state {
		color: var(--accent-cream);
	}

	/* the waveform: calm while listening, spiking while transmitting */
	.wave {
		position: relative;
		display: flex;
		align-items: center;
		gap: 3px;
		height: 3.2rem;
		margin: 1rem 0 1.4rem;
		overflow: hidden;
	}

	.wave i {
		flex: 1;
		height: calc(var(--h) * 16%);
		background: var(--ink-muted);
		border-radius: 1px;
		transition:
			height 0.4s cubic-bezier(0.22, 1, 0.36, 1),
			background 0.4s ease;
	}

	.radio.sending .wave i {
		height: calc(var(--h) * 100%);
		background: var(--accent-cream);
	}

	.radio.sent .wave i {
		height: calc(var(--h) * 10%);
	}

	.pulse {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 2px;
		background: var(--ink-strong);
		opacity: 0;
	}

	.radio.sending .pulse {
		animation: cross 1.1s cubic-bezier(0.5, 0, 0.3, 1) forwards;
	}

	@keyframes cross {
		0% {
			opacity: 1;
			left: 0;
		}
		92% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			left: 100%;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.wave i {
			animation: idle 2.4s var(--d) ease-in-out infinite;
		}

		.radio.sending .wave i {
			animation: spike 0.5s var(--d) ease-in-out infinite;
		}
	}

	@keyframes idle {
		50% {
			height: calc(var(--h) * 34%);
		}
	}

	@keyframes spike {
		50% {
			height: calc(var(--h) * 45%);
		}
	}

	.contact-form {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
	}

	.contact-form input,
	.contact-form textarea,
	.contact-form button[type='submit'] {
		background: var(--surface-0);
		border: 1px solid var(--surface-2);
		color: var(--ink-strong);
		font: inherit;
		font-size: 1.02rem;
		padding: 0.85rem 1rem;
		transition:
			border-color 0.25s ease,
			opacity 0.3s ease;
	}

	.contact-form input::placeholder,
	.contact-form textarea::placeholder {
		color: var(--ink-muted);
	}

	.contact-form input:focus,
	.contact-form textarea:focus,
	.contact-form button[type='submit']:focus-visible {
		outline: none;
		border-color: var(--ink-soft);
	}

	.contact-form textarea,
	.contact-form button[type='submit'] {
		grid-column: 1 / -1;
	}

	.contact-form textarea {
		resize: vertical;
	}

	.contact-form button[type='submit'] {
		font-family: var(--font-mono);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45em;
	}

	.contact-form button[type='submit']:hover {
		border-color: var(--ink-soft);
	}

	.contact-form :disabled {
		opacity: 0.55;
	}

	.feedback {
		margin: 1rem 0 0;
		line-height: 1.5;
	}

	.again {
		margin-left: 0.5rem;
		color: var(--ink-strong);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.contact-rows {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.info-row {
		font-family: var(--font-mono);
		font-size: 1.1rem;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.55rem;
	}

	.row-arrow {
		display: inline-flex;
		align-items: center;
	}

	.copy-btn {
		display: inline-flex;
		align-items: center;
		color: var(--ink-soft);
		padding: 0.2rem;
		transition: color 0.15s ease;
	}

	.copy-btn:hover,
	.copy-btn:focus-visible {
		color: var(--ink-strong);
	}

	@media (max-width: 560px) {
		.contact-form {
			grid-template-columns: 1fr;
		}
	}
</style>
