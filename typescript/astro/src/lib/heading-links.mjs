// @ts-check
import { satteriHeadingIdsPlugin } from '@astrojs/markdown-satteri';

/**
 * Markdown plugins that turn every h2/h3 into a link to itself, so a section can
 * be shared. Astro only adds heading ids after user plugins have run, so its id
 * plugin is run early here; the second run keeps the existing ids.
 *
 * @type {import('satteri').HastPluginList}
 */
export const headingLinks = [
	satteriHeadingIdsPlugin(),
	{
		name: 'heading-links',
		element: {
			filter: ['h2', 'h3'],
			visit(node, ctx) {
				const id = node.properties?.id;
				// A link can't contain another link, so leave those headings alone.
				if (!id || node.children.some((c) => c.type === 'element' && c.tagName === 'a')) return;
				ctx.setField(node, 'children', [
					{
						type: 'element',
						tagName: 'a',
						properties: { className: ['heading-link'], href: `#${id}` },
						children: [...node.children],
					},
				]);
			},
		},
	},
];
