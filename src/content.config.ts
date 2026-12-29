import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    section: z.enum(['ai', 'engineering', 'security', 'career', 'off-topic']),
    tags: z.array(z.string()).default([]),
    sourceUrl: z.string().url().optional(),
  }),
});

export const collections = { blog };
