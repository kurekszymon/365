// @ts-check

import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { alerts } from './src/lib/alerts.mjs';
import { copyCode } from './src/lib/copy-code.mjs';
import { headingLinks } from './src/lib/heading-links.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://kurek.sh',
	integrations: [mdx(), sitemap()],
	markdown: {
		processor: satteri({ hastPlugins: [...headingLinks, ...alerts] }),
		shikiConfig: { transformers: [copyCode] },
	},
});
