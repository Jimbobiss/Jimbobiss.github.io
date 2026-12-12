import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../consts';
import { getArticles } from '../lib/content';

export async function GET(context: APIContext) {
	const articles = await getArticles();
	return rss({
		title: SITE.title,
		description: SITE.description,
		site: context.site!,
		items: articles.map((a) => ({
			title: a.data.title,
			description: a.data.description,
			pubDate: a.data.date,
			categories: a.data.tags,
			link: `/writing/${a.id}/`,
		})),
	});
}
