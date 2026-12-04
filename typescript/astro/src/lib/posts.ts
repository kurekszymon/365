import { type CollectionEntry, getCollection } from "astro:content";

export type Post = CollectionEntry<"blog">;

/**
 * All blog posts, newest first. Drafts are included in `astro dev` and left
 * out of production builds, so they never reach pages, tags, RSS or share cards.
 */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection(
		"blog",
		(post) => import.meta.env.DEV || !post.data.draft,
	);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
