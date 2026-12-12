// @ts-check

/**
 * Marks code blocks fenced as ```sh copy, so CodeCopy.astro gives them a copy button.
 *
 * @type {import('shiki').ShikiTransformer}
 */
export const copyCode = {
	name: 'copy-code',
	pre(node) {
		if (this.options.meta?.__raw?.split(/\s+/).includes('copy')) {
			node.properties['data-copy'] = '';
		}
	},
};
