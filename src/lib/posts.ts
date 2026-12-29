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
