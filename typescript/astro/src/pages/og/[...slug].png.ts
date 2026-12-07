// Build-time Open Graph cards: one 1200×630 PNG per post at /og/<slug>.png.
// Only used in share previews (see BaseHead.astro); never shown on the page.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { APIRoute, GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import satori from 'satori';
import { SITE_TITLE } from '../../consts';
import { getPosts } from '../../lib/posts';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Dark palette from src/styles/global.css (prefers-color-scheme: dark).
const COLORS = {
	bg: '#15161a',
	fg: '#e6e6e3',
	muted: '#9a9a96',
	accent: '#8fabff',
	border: '#2b2d33',
};

export const getStaticPaths = (async () => {
	const posts = await getPosts();
	return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

// Fonts are read once per build, not once per post.
let fonts: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;
const loadFonts = () =>
	(fonts ??= Promise.all(
		([[400, 'regular'], [700, 'bold']] as const).map(async ([weight, file]) => ({
			name: 'Atkinson',
			weight,
			style: 'normal' as const,
			data: await readFile(join(process.cwd(), `src/assets/fonts/atkinson-${file}.woff`)),
		})),
	));

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
	type,
	props: { style, children },
});

export const GET: APIRoute<{ post: CollectionEntry<'blog'> }> = async ({ props }) => {
	const { title, cardTitle, pubDate, tags } = props.post.data;

	// "05: one commit at a time 🚧" → number "05", title "one commit at a time".
	// `cardTitle` overrides the title; each "\n" in it starts a new line.
	// Emoji are dropped: Atkinson has no glyphs for them.
	const match = title.match(/^(\d+):\s*(.*)$/);
	const number = match?.[1];
	const lines = (cardTitle ?? match?.[2] ?? title)
		.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
		.split('\n')
		.map((line) => line.replace(/\s+/g, ' ').trim())
		.filter(Boolean);
	const longest = Math.max(...lines.map((line) => line.length));

	const date = pubDate.toLocaleDateString('en-us', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	});
	const meta = [date, ...tags.map((t) => `#${t}`)].join('  ·  ');

	const card = el(
		'div',
		{
			boxSizing: 'border-box',
			width: OG_WIDTH,
			height: OG_HEIGHT,
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
			padding: '72px 80px',
			background: COLORS.bg,
			color: COLORS.fg,
			fontFamily: 'Atkinson',
		},
		[
			// Header row, like the site header: name on the left, post number on the right.
			el(
				'div',
				{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'baseline' },
				[
					el('div', { display: 'flex', fontSize: 36, fontWeight: 700 }, SITE_TITLE),
					el('div', { display: 'flex', fontSize: 30, color: COLORS.muted }, number ? `#${number}` : ''),
				],
			),
			el(
				'div',
				{
					display: 'flex',
					flexDirection: 'column',
					width: '100%',
					fontSize: longest > 40 ? 64 : 80,
					fontWeight: 700,
					lineHeight: 1.15,
				},
				lines.map((line) => el('div', { display: 'flex' }, line)),
			),
			// Footer row, like the post's older/newer nav: thin divider, muted meta.
			el(
				'div',
				{
					display: 'flex',
					width: '100%',
					justifyContent: 'space-between',
					alignItems: 'center',
					paddingTop: 28,
					borderTop: `2px solid ${COLORS.border}`,
					fontSize: 28,
				},
				[
					el('div', { display: 'flex', color: COLORS.muted }, meta),
					el('div', { display: 'flex', color: COLORS.accent }, 'kurek.sh'),
				],
			),
		],
	);

	const svg = await satori(card as Parameters<typeof satori>[0], {
		width: OG_WIDTH,
		height: OG_HEIGHT,
		fonts: await loadFonts(),
	});
	const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng();

	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
