/**
 * All the site's own wording, in one place.
 * (Articles and projects live in src/content/ instead.)
 *
 * Every piece of text sits between `backticks`, so apostrophes and quote
 * marks are fine as they are. Fields marked "HTML ok" can also contain
 * simple HTML, such as <a href="...">links</a> or <em>emphasis</em>.
 */

/* ---------- Who you are ---------- */

export const SITE = {
	/** Shown top left, in the browser tab, the footer and link previews. */
	name: `James Hearn`,
	/** The default description for search engines and link previews. */
	description: `James Hearn writes about software, AI, making physical things and what he learns along the way.`,
};

/** Footer and About links. Leave an href empty (``) to hide the link. */
export const LINKS = [
	{ label: `Email`, href: `mailto:jameshearn.dev@gmail.com` },
	{ label: `GitHub`, href: `https://github.com/Jimbobiss` },
	{ label: `LinkedIn`, href: `` },
	{ label: `RSS`, href: `/rss.xml` },
].filter((l) => l.href);

/** The menu at the top of every page. */
export const NAV = [
	{ label: `Articles`, href: `/writing/` },
	{ label: `Projects`, href: `/projects/` },
	{ label: `About`, href: `/#about` },
];

/* ---------- Home page ---------- */

export const HOME = {
	eyebrow: `Engineer · Developer · UK`,
	headline: `Thoughts on agentic development, making things, and what I've learnt along the way.`,
	/** HTML ok. */
	intro: `I'm James, an engineer from the UK. You'll find here thoughts on the great technologies of our time, their uses and a little bit about my own foray into the sphere.`,

	/** The caption under the big contour map; the map's code number follows it. */
	artCaption: `Fig. 01: an imaginary landscape, seed`,
	redrawButton: `Draw another ↻`,

	writingHeading: `Articles`,
	allWritingLink: `All articles →`,
	projectsHeading: `Projects`,
	allProjectsLink: `All projects →`,

	aboutHeading: `About`,
	/** HTML ok. For a second paragraph, close and reopen it: `First.</p><p>Second.` */
	about: `I've spent my career so far mostly in product engineering - specifically CAD, CAM and CNC, but also on the sales and business end of things. In my own time, I've been programming and developing projects and software since I was fourteen. I also love to sail, hike, run and generally make the most of the beautiful outdoors we're lucky to enjoy in the UK.`,
	/** Describes the photo for screen readers. Replace the photo at src/assets/headshot.jpg. */
	photoAlt: `James Hearn`,
};

/* ---------- Writing and Projects pages ---------- */

export const WRITING_PAGE = {
	heading: `Articles`,
	/** HTML ok. */
	intro: `Pieces on AI development, making things and whatever I'm learning at the moment. Plus a spatter of my unrelated musings.`,
	/** For search engines and link previews. */
	description: `Articles by James Hearn on software, AI, making things and the outdoors.`,
	/** Shown on the home page and the Writing page while there are no articles. */
	emptyTitle: `The first article is on its way`,
	/** HTML ok. */
	emptyText: `Subscribe via <a href="/rss.xml">RSS</a> to hear when it lands.`,
	/** The link at the top of each article. */
	backLink: `All writing`,
	/** The label on the newest article on the home page. */
	latestLabel: `Latest`,
};

export const PROJECTS_PAGE = {
	heading: `Projects`,
	/** HTML ok. */
	intro: `Things I've built, and what I learned building them.`,
	description: `Things James Hearn has built.`,
	emptyTitle: `Nothing here yet`,
	/** HTML ok. */
	emptyText: `New projects will show up here as I build them.`,
	backLink: `All projects`,
	liveLink: `Live site ↗`,
	sourceLink: `Source ↗`,
};

/* ---------- Everything else ---------- */

export const FOOTER = {
	/** HTML ok. The © year and your name come before it. */
	colophon: `Built with Astro. Contour art is drawn in code, seeded from each page.`,
};

export const NOT_FOUND = {
	eyebrow: `404`,
	heading: `Off the edge of the map.`,
	/** HTML ok. */
	text: `That page doesn't exist, or it has moved. <a href="/">Head back home</a>.`,
};
