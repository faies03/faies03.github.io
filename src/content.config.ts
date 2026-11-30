import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    category: z.string(),
    theme: z.enum(['heart', 'flight']),
    order: z.number(),
    summary: z.string(),
    tools: z.array(z.string()),
    findings: z.array(z.string()).optional(),
    visuals: z.array(z.object({
      src: z.string(),
      alt: z.string(),
      caption: z.string().optional(),
    })).optional(),
    datasetUrl: z.url().optional(),
    repositoryUrl: z.url().optional(),
    demoUrl: z.url().optional(),
  }),
});

export const collections = { projects };
