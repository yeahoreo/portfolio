# oreo

just my website showing who i am and my projects.

built with sveltekit, svelte 5 and vite. the space stuff is plain canvas and svg. hosted on cloudflare.

## adding a project

add an entry to `projects` in `src/lib/data/site.js`. the solar system grows on its own: every new project gets its own planet on a new outer orbit.

the galaxy map groups projects into solar systems, eight to a system. add `system: 'some name'` to a project to group them yourself.
