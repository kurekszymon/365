// Cloudflare Pages Function: POST /api/feedback
// Records one "did you like this post" vote as a row in the D1 `votes` table.
// Nothing is stored about the visitor: no IP, no user agent, no cookies. Only post, vote, day.
//
// Totals per post (D1 console in the Cloudflare dashboard):
//   SELECT post, SUM(vote = 'up') AS yes, SUM(vote = 'down') AS no FROM votes GROUP BY post;

/** The subset of the D1 binding this function uses. */
interface D1Database {
	prepare(query: string): { bind(...values: unknown[]): { run(): Promise<unknown> } };
}

interface Env {
	DB?: D1Database;
	/** Static assets of this Pages deployment. */
	ASSETS: { fetch(input: Request | string, init?: RequestInit): Promise<Response> };
}

const VOTES = new Set(["up", "down"]);
// Post ids are content-collection slugs, e.g. "02-no-analytics-easywed".
const POST_ID = /^[a-z0-9-]{1,100}$/;

export const onRequestPost = async ({
	request,
	env,
}: {
	request: Request;
	env: Env;
}): Promise<Response> => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return new Response("bad json", { status: 400 });
	}

	const { post, vote } = (body ?? {}) as { post?: unknown; vote?: unknown };
	if (typeof post !== "string" || !POST_ID.test(post) || typeof vote !== "string" || !VOTES.has(vote)) {
		return new Response("bad vote", { status: 400 });
	}

	// Only published posts: each one gets a share card at /og/<id>.png, and nothing else does.
	const card = await env.ASSETS.fetch(new URL(`/og/${post}.png`, request.url).href, { method: "HEAD" });
	if (!card.ok) {
		return new Response("no such post", { status: 404 });
	}

	// A missing binding or a failed write (e.g. daily free-plan limit) is not the visitor's problem.
	try {
		await env.DB?.prepare("INSERT INTO votes (post, vote) VALUES (?, ?)").bind(post, vote).run();
	} catch (error) {
		console.error("feedback: insert failed", error);
	}

	return new Response(null, { status: 204 });
};
