import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export const sections = [
  { id: 'ai', label: 'AI' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'security', label: 'Security' },
  { id: 'career', label: 'Career advice' },
  { id: 'off-topic', label: 'Off topic' },
] as const;

export function displayTags(post: BlogPost): string[] {
  return post.data.tags.filter((tag) => tag !== 'English');
}

// A post is listed under its section and under any topic it is also tagged with.
export function topicsOf(post: BlogPost): string[] {
  const tags = post.data.tags.map((tag) => tagLabel(tag).toLowerCase());
  return sections
    .filter((s) => s.id === post.data.section || tags.includes(s.label.toLowerCase()))
    .map((s) => s.id);
}

export function tagLabel(tag: string): string {
  return tag.replaceAll('-', ' ');
}

export async function getPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
