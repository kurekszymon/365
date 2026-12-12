import type { APIContext } from "astro";
import { getPosts, type Post } from "../lib/posts";

// Plain-text version of each post at /<id>.txt, read by public/cli.sh.

export async function getStaticPaths() {
	const posts = await getPosts();
	return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export function GET({ props, site }: APIContext<{ post: Post }>) {
	const { post } = props;
	const date = post.data.pubDate.toLocaleDateString("en-us", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});

	// Posts stay markdown; only what a terminal can't show is rewritten.
	const body = (post.body ?? "")
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "[image: $1]")
		.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => `${text} (${new URL(href, site).href})`)
		.replace(/^(```\S+) copy$/gm, "$1")
		.replace(/\n{3,}/g, "\n\n")
		.trim();

	const url = new URL(`/${post.id}`, site).href;
	return new Response(`${post.data.title}\n${date} - ${url}\n\n${body}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
