import { useState, useEffect } from 'react';
import type { Article, Comment } from '@/types/models';
import { getCommentsByArticle } from '@/api/endpoints/getCommentsByArticle';
import { sortComments } from '@/utils/comments';

export function useArticleComments(articleToDisplay: Article | null): {
  commentsToDisplay: Comment[];
  setCommentsToDisplay: React.Dispatch<React.SetStateAction<Comment[]>>;
  error: string | null;
  isLoading: boolean;
} {
  const [commentsToDisplay, setCommentsToDisplay] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!articleToDisplay) return;

    setIsLoading(true);
    setError(null);

    const fetchArticleComments = async (articleToDisplay: Article) => {
      try {
        const response = await getCommentsByArticle(articleToDisplay);
        if (!response)
          throw new Error(`Could not load comments for article ${articleToDisplay.articleId}`);

        const comments = sortComments(response.comments);
        setCommentsToDisplay(comments);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticleComments(articleToDisplay);
  }, [articleToDisplay]);

  return {
    commentsToDisplay,
    setCommentsToDisplay,
    error,
    isLoading,
  };
}
