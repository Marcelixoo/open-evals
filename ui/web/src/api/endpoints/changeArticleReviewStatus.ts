import { supabase } from '@/api/client/supabaseClient';
import { toReview } from '@/api/client/mappers';

import { type Review } from '@/types/models';

interface ArticleReviewStatusInput {
  reportId: number;
  articleId: number;
  reviewedBy: string;
  reviewStatus: 'pending' | 'reviewed';
}

interface ArticleReviewStatusResponse {
  review: Review;
}

export const changeArticleReviewStatus = async ({
  reportId,
  articleId,
  reviewedBy,
  reviewStatus,
}: ArticleReviewStatusInput): Promise<ArticleReviewStatusResponse> => {
  const result = await supabase
    .from('review')
    .insert({
      report_id: reportId,
      article_id: articleId,
      reviewed_by: reviewedBy,
      review_status: reviewStatus,
      reviewed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (result.error) {
    throw new Error(
      `Error adding review event for article ${articleId} in report ${reportId}: ${result.error.message}`
    );
  }

  return { review: toReview(result.data) };
};
