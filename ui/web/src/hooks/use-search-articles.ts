import { useMemo, useState } from 'react';
import type { Article } from '@/types/models';

function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // remove punctuation like ":" or "-"
    .replace(/\s+/g, ' ') // normalize multiple spaces
    .trim();
}

/**
 * Custom hook for advanced articles search.
 * It allows searching by normalized article ID or real size.
 *
 * @param allArticles - Array of articles to search within.
 * @returns Object containing search state and filtered articles.
 */
export function useAdvancedArticlesSearch(articles: Article[]) {
  const [search, setSearch] = useState({
    q: '',
  });

  const filteredArticles = useMemo(() => {
    const query = normalize(search.q);

    return articles.filter((article) => {
      const articleId = normalize(article.articleId || '');
      if (articleId.includes(query)) return true;

      const tags = article.tags;
      if (tags.some((tag) => normalize(tag.name).includes(query))) return true;

      const realSize = normalize(article.realSize || '');
      if (realSize.includes(query)) return true;

      const sizeParts = realSize.split(' ');
      const queryParts = query.split(' ');
      return queryParts.every((q) => sizeParts.includes(q));
    });
  }, [search, articles]);

  return { search, setSearch, filteredArticles };
}

export function useSimpleArticlesSearch(allArticles: Article[]) {
  const [search, setSearch] = useState('');

  const filteredArticles = useMemo(() => {
    if (!search.trim()) return allArticles;
    return allArticles.filter((article) =>
      article?.realSize?.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, allArticles]);

  return { search, setSearch, filteredArticles };
}
