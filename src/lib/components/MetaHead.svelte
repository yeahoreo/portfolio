<script>
	import { page } from '$app/state';
	import { siteConfig } from '$lib/data/site.js';

	let { title, description } = $props();

	const fullTitle = $derived(title ? `${title} · ${siteConfig.name}` : siteConfig.name);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<meta property="og:site_name" content={siteConfig.name} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={siteConfig.url + page.url.pathname} />
	<meta property="og:image" content={siteConfig.url + '/og.png'} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
