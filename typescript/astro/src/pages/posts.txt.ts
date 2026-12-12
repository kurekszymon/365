import { getPosts } from "../lib/posts";

// List of posts for public/cli.sh, newest first: id|date|tag,tag|title
// Scripts people already installed read this, so keep the format as it is.
export async function GET() {
	const posts = await getPosts();
	const lines = posts.map(({ id, data }) =>
		[id, data.pubDate.toDateString(), data.tags.join(","), data.title].join("|"),
	);
	return new Response(`${lines.join("\n")}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
