import { useState, useEffect, useCallback, useRef } from 'react';
import type { Article, Report } from '@/types/models';
import { getArticlesByReport } from '@/api/endpoints/getArticlesByReport';

function shallowEqual(a: Article[], b: Article[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((item, index) => item.id === b[index].id && item.status === b[index].status);
}

export function useArticles(report: Report | null): {
  articles: Article[];
  isLoading: boolean;
  error: string | null;
  lastUpdatedAt: Date | null;
  refresh: () => void;
  onArticleStatusUpdated: (articleId: number, status: string) => void;
} {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
  const previous = useRef<Article[]>([]);

  const fetchData = useCallback(async (report: Report | null) => {
    try {
      if (!report) return;

      const response = await getArticlesByReport(report.id);
      if (!response) throw new Error(`Could not load articles from report ${report.id}`);

      const newArticles = response.articles;
      if (!shallowEqual(previous.current, newArticles)) {
        previous.current = newArticles;
        setArticles(newArticles);
      }

      setLastUpdatedAt(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!report) return;
    setIsLoading(true);
    fetchData(report);
  }, [report, fetchData]);

  const onArticleStatusUpdated = (articleId: number, status: string) => {
    setArticles((prevArticles) =>
      prevArticles.map((article) => {
        if (article.id !== articleId) return article;

        return { ...article, status };
      })
    );
    previous.current = []; // invalidate our cache
  };

  return {
    articles,
    isLoading,
    error,
    lastUpdatedAt,
    refresh: () => fetchData(report),
    onArticleStatusUpdated,
  };
}
