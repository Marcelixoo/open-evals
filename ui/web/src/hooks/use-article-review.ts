import { useState, useEffect } from 'react';

import { toggleReviewStatus, type Article, type Review } from '@/types/models';

import { getArticleReviewStatus } from '@/api/endpoints/getReviewStatusByArticle';
import { changeArticleReviewStatus } from '@/api/endpoints/changeArticleReviewStatus';

export function useArticleReview(
  articleToDisplay: Article | null,
  username: string
): {
  review: Review | null;
  onReviewStatusChange: (review: Review) => void;
  status: {
    error: string | null;
    isLoading: boolean;
  };
} {
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!articleToDisplay?.id || !articleToDisplay?.reportId) return;

    setError(null);

    setIsLoading(true);

    const fetchArticleLatestReview = async (articleId: number, reportId: number) => {
      try {
        if (reportId === null) return;
        const response = await getArticleReviewStatus({
          articleId,
          reportId,
        });
        if (!response) throw new Error(`Could not load review status for article ${articleId}`);

        setReview(response.review);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticleLatestReview(articleToDisplay.id, articleToDisplay.reportId);
  }, [articleToDisplay?.id, articleToDisplay?.reportId]);

  const onReviewStatusChange = async (review: Review) => {
    if (!review || !username) {
      return;
    }

    const newReview = toggleReviewStatus(review);

    try {
      const response = await changeArticleReviewStatus({
        ...newReview,
        reviewedBy: username,
      });
      setReview(response.review);
    } catch (err) {
      console.error('Error changing article review status:', err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    }
  };

  return {
    review,
    onReviewStatusChange,
    status: {
      error,
      isLoading,
    },
  };
}
