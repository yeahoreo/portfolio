<script>
	import Glyph from '$lib/components/Glyph.svelte';
	import PlaceholderFrame from '$lib/components/PlaceholderFrame.svelte';

	let { data } = $props();
	const project = $derived(data.project);

	let activeIndex = $state(0);

	$effect(() => {
		// Reset carousel when navigating between projects
		void project.slug;
		activeIndex = 0;
	});

	function prevSlide() {
		const count = project.slides.length;
		activeIndex = (activeIndex - 1 + count) % count;
	}

	function nextSlide() {
		const count = project.slides.length;
		activeIndex = (activeIndex + 1) % count;
	}

	function onKeydown(event) {
		if (project.slides.length < 2) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.target?.closest?.('input, textarea, select, [contenteditable]')) return;

		if (event.key === 'ArrowLeft') prevSlide();
		if (event.key === 'ArrowRight') nextSlide();
	}
</script>

<svelte:window onkeydown={onKeydown} />

<main class="case-study">
	<div class="narrow head-top">
		<a class="back-link" href="/projects"><Glyph glyph="<-" />projects</a>
	</div>

	<div class="narrow head-main">
		<div class="title-row">
			<h1>{project.title}</h1>
			<div class="links">
				{#if project.liveUrl}
					<a class="ext-link mono" href={project.liveUrl} target="_blank" rel="noreferrer">
						<span>site</span><Glyph glyph="/>" />
					</a>
				{/if}
				{#if project.repoUrl}
					<a class="ext-link mono" href={project.repoUrl} target="_blank" rel="noreferrer">
						<span>github</span><Glyph glyph="/>" />
					</a>
				{/if}
			</div>
		</div>

		<p class="subtitle">{project.summary}</p>
		<p class="meta">
			{project.year}
			<span class="dim">/</span>
			{project.stack.join(' · ')}
		</p>
	</div>

	<section class="carousel" aria-label="{project.title} preview frames">
		<div class="track" style:transform={`translateX(calc(50% - ${activeIndex * 66 + 33}%))`}>
			{#each project.slides as slide, idx (slide.label)}
				<div class="slide" class:active={idx === activeIndex}>
					<PlaceholderFrame
						pattern={project.pattern}
						accent={project.accent}
						image={slide.image}
						label={slide.label}
						sublabel={slide.caption}
					/>
				</div>
			{/each}
		</div>

		{#if project.slides.length > 1}
			<button class="nav-btn prev" type="button" onclick={prevSlide} aria-label="previous slide">
				<span aria-hidden="true"><Glyph glyph="<-" /></span>
			</button>
			<button class="nav-btn next" type="button" onclick={nextSlide} aria-label="next slide">
				<span aria-hidden="true"><Glyph glyph="->" /></span>
			</button>
		{/if}
	</section>

	<article class="narrow prose">
		{#each project.sections as section (section.heading)}
			<h2>{section.heading}</h2>
			{#each section.paragraphs ?? [] as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
			{#if section.items}
				<ul>
					{#each section.items as item, i (i)}
						<li>{item}</li>
					{/each}
				</ul>
			{/if}
		{/each}
	</article>
</main>

<style>
	.case-study {
		width: 100%;
		padding: 1.5rem 0 8rem;
	}

	.narrow {
		width: 100%;
		max-width: var(--reading-width);
		margin: 0 auto;
		padding: 0 var(--gutter-narrow);
	}

	.head-main {
		margin: 1rem auto 2.25rem;
	}

	.title-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
	}

	h1 {
		font-size: 2.8rem;
		margin: 0;
	}

	.links {
		display: flex;
		gap: 1.5rem;
	}

	.links a {
		font-size: 1.25rem;
	}

	.subtitle {
		margin: 0.65rem 0 0.35rem;
		font-style: italic;
		color: var(--ink-soft);
	}

	.meta {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.95rem;
		color: var(--ink-muted);
	}

	.carousel {
		position: relative;
		overflow: hidden;
		width: 100%;
		padding: 0.5rem 0 1.5rem;
	}

	.track {
		display: flex;
		transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.slide {
		flex: 0 0 66%;
		padding: 0 1rem;
		opacity: 0.45;
		transition: opacity 0.25s ease;
	}

	.slide.active {
		opacity: 1;
	}

	.nav-btn {
		position: absolute;
		top: 0;
		bottom: 1.5rem;
		width: 17%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.nav-btn span {
		font-family: var(--font-mono);
		font-size: 1.65rem;
		color: var(--ink-strong);
		background: var(--surface-1);
		border: 2px solid var(--surface-2);
		width: 3rem;
		height: 3rem;
		display: grid;
		place-items: center;
		opacity: 0;
		transition:
			opacity 0.2s ease,
			transform 0.2s ease;
	}

	.nav-btn:hover span,
	.nav-btn:focus-visible span {
		opacity: 1;
		transform: scale(1.08);
	}

	.nav-btn.prev {
		left: 0;
	}

	.nav-btn.next {
		right: 0;
	}

	.prose {
		margin-top: 1.5rem;
	}

	@media (max-width: 850px) {
		.track {
			transform: none !important;
			flex-direction: column;
			gap: 1.25rem;
			padding: 0 var(--gutter-narrow);
		}

		.slide {
			flex: none;
			padding: 0;
			opacity: 1;
		}

		.nav-btn {
			display: none;
		}
	}
</style>
