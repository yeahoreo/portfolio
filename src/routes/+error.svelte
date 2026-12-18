<script>
	import { page } from '$app/state';
	import Glyph from '$lib/components/Glyph.svelte';
</script>

<main class="error-page">
	<h1>{page.status}</h1>
	<p class="muted">{page.error?.message?.toLowerCase() || 'page not found.'}</p>
	<a class="back-link" href="/"><Glyph glyph="<-" />home</a>
</main>

<style>
	.error-page {
		width: 100%;
		max-width: var(--reading-width);
		margin: 4rem auto 8rem;
		padding: 0 var(--gutter-narrow);
	}
</style>
