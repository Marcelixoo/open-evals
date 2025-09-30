import { type Article, type Tag } from '@/types/models';

// Predicates work as a filter criteria which to filter articles by

export function createTagPredicate(selectedTags: Tag[]) {
  if (selectedTags.length === 0) return () => true;

  const selectedTagIds = new Set(selectedTags.map((tag) => tag.id));

  return (article: Article) => article.tags?.some((tag) => selectedTagIds.has(tag.id)) ?? false;
}
