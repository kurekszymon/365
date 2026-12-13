// @ts-check

/** Octicons (MIT), the same 16px icons GitHub uses. */
const ALERTS = {
	NOTE: {
		label: 'Note',
		icon: 'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z',
	},
	IMPORTANT: {
		label: 'Important',
		icon: 'M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
	},
	WARNING: {
		label: 'Warning',
		icon: 'M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
	},
};

/**
 * GitHub-style alerts: a blockquote whose first line is [!NOTE], [!IMPORTANT] or
 * [!WARNING] gets a coloured title with an icon. Styled in global.css.
 *
 * @type {import('satteri').HastPluginList}
 */
export const alerts = [
	{
		name: 'alerts',
		element: {
			filter: ['blockquote'],
			visit(node, ctx) {
				const index = node.children.findIndex((c) => c.type === 'element');
				const first = node.children[index];
				if (first?.type !== 'element' || first.tagName !== 'p') return;
				const [marker, ...rest] = first.children;
				if (marker?.type !== 'text') return;
				const match = marker.value.match(/^\[!(NOTE|IMPORTANT|WARNING)\][ \t]*(?:\n|$)/);
				if (!match) return;

				const type = /** @type {keyof typeof ALERTS} */ (match[1]);
				const { label, icon } = ALERTS[type];
				const text = marker.value.slice(match[0].length);
				/** @type {typeof first.children} */
				const body = text ? [{ type: 'text', value: text }, ...rest] : rest;

				ctx.setField(node, 'properties', {
					...node.properties,
					className: ['alert', `alert-${type.toLowerCase()}`],
				});
				ctx.setField(node, 'children', [
					{
						type: 'element',
						tagName: 'p',
						properties: { className: ['alert-title'] },
						children: [
							{
								type: 'element',
								tagName: 'svg',
								properties: { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'currentColor', ariaHidden: 'true' },
								children: [{ type: 'element', tagName: 'path', properties: { d: icon }, children: [] }],
							},
							{ type: 'text', value: label },
						],
					},
					...(body.length
						? [{ type: /** @type {const} */ ('element'), tagName: 'p', properties: {}, children: body }]
						: []),
					...node.children.slice(index + 1),
				]);
			},
		},
	},
];
