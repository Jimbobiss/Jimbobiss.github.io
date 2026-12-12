export const SITE = {
	title: 'James Hearn',
	description:
		'James Hearn writes about software, AI, making physical things and what he learns along the way.',
	author: 'James Hearn',
};

/** Leave a link's href empty to hide it. */
export const LINKS = [
	{ label: 'Email', href: 'mailto:jameshearn.dev@gmail.com' },
	{ label: 'GitHub', href: 'https://github.com/Jimbobiss' },
	{ label: 'LinkedIn', href: '' },
	{ label: 'RSS', href: '/rss.xml' },
].filter((l) => l.href);
