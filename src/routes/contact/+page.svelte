<script>
	import { siteConfig } from '$lib/data/site.js';
	import Glyph from '$lib/components/Glyph.svelte';
	import Icon from '$lib/components/Icon.svelte';

	let email = $state('');
	let copiedField = $state('');
	let statusText = $state('submit');
	let feedback = $state('');

	// Assemble placeholder address at runtime so static HTML omits a plain mailto string
	$effect(() => {
		email = siteConfig.emailParts.join('@');
	});

	async function copyValue(value, field) {
		if (!value || !navigator.clipboard) return;
		await navigator.clipboard.writeText(value);
		copiedField = field;
		feedback = `${field} copied`;
		setTimeout(() => {
			if (copiedField === field) copiedField = '';
		}, 1200);
	}

	function handleSubmit(event) {
		event.preventDefault();
		statusText = 'form not wired yet';
		feedback = 'connect this form to your preferred endpoint when ready.';
		setTimeout(() => {
			statusText = 'submit';
		}, 2400);
	}
</script>

<main class="column">
	<h1>contact</h1>
	<p>placeholder contact links and a form shell ready to wire up to an endpoint later.</p>

	<div class="contact-rows">
		<div class="info-row">
			<Icon name="mail" size="1.05em" />
			<span>email</span>
			<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
			<a class="ext-link" href={email ? `mailto:${email}` : undefined}>
				<span>{email || 'loading...'}</span>
				<Glyph glyph="/>" />
			</a>
			<button
				class="copy-btn"
				type="button"
				onclick={() => copyValue(email, 'email')}
				aria-label="copy email"
			>
				<Icon name={copiedField === 'email' ? 'check' : 'copy'} size="1em" />
			</button>
		</div>

		<div class="info-row">
			<Icon name="terminal" size="1.05em" />
			<span>discord</span>
			<span class="muted row-arrow" aria-hidden="true"><Glyph glyph="->" /></span>
			<span>{siteConfig.discordHandle}</span>
			<button
				class="copy-btn"
				type="button"
				onclick={() => copyValue(siteConfig.discordHandle, 'discord')}
				aria-label="copy discord handle"
			>
				<Icon name={copiedField === 'discord' ? 'check' : 'copy'} size="1em" />
			</button>
		</div>
	</div>

	<h2>message</h2>
	<form class="contact-form" onsubmit={handleSubmit}>
		<input type="text" name="name" placeholder="name" aria-label="name" required />
		<input
			type="email"
			name="email"
			placeholder="email (optional)"
			aria-label="email (optional)"
		/>
		<textarea
			name="message"
			rows="5"
			placeholder="your message..."
			aria-label="your message"
			required
		></textarea>
		<button type="submit">
			<span>{statusText}</span>{#if statusText === 'submit'}<Glyph glyph="->" />{/if}
		</button>
	</form>

	{#if feedback}
		<p class="feedback muted" role="status">{feedback}</p>
	{/if}
</main>

<style>
	.column {
		width: 100%;
		max-width: var(--reading-width);
		margin: 0 auto 8rem;
		padding: 0 var(--gutter-narrow);
	}

	.contact-rows {
		margin: 1.5rem 0 2.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.info-row {
		font-family: var(--font-mono);
		font-size: 1.15rem;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.55rem;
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

	.contact-form {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-top: 1rem;
	}

	input,
	textarea,
	button[type='submit'] {
		background: var(--surface-1);
		border: 2px solid var(--surface-2);
		color: var(--ink-strong);
		font: inherit;
		font-size: 1.05rem;
		padding: 0.9rem 1rem;
		transition: border-color 0.2s ease;
	}

	input::placeholder,
	textarea::placeholder {
		color: var(--ink-muted);
	}

	input:focus,
	textarea:focus,
	button[type='submit']:focus-visible {
		outline: none;
		border-color: var(--ink-soft);
	}

	textarea,
	button[type='submit'] {
		grid-column: 1 / -1;
	}

	textarea {
		resize: vertical;
	}

	button[type='submit'] {
		font-family: var(--font-mono);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45em;
		cursor: pointer;
	}

	.row-arrow {
		display: inline-flex;
		align-items: center;
	}

	button[type='submit']:hover {
		border-color: var(--ink-soft);
	}

	.feedback {
		font-family: var(--font-mono);
		font-size: 0.95rem;
		margin-top: 0.85rem;
	}

	@media (max-width: 640px) {
		.contact-form {
			grid-template-columns: 1fr;
		}
	}
</style>
