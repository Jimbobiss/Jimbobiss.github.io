/**
 * view-transition-name for an entry's art, shared by the list thumbnail and
 * the article banner so the browser morphs one into the other on navigation.
 */
export function artTransition(id: string) {
	return `view-transition-name: art-${id.replace(/[^a-zA-Z0-9-]/g, '-')}`;
}
