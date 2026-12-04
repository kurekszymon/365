import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  // Load Markdown and MDX files in the `src/content/blog/` directory.
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  // Type-check frontmatter using a schema
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      // Share-card title; "\n" forces a line break. Defaults to the title.
      cardTitle: z.string().optional(),
      tags: z.array(z.string()).default([]),
      // Drafts show up in `astro dev` only; production builds skip them.
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
