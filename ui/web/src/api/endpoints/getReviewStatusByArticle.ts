import { supabase } from '../client/supabaseClient';
import { toReview } from '../client/mappers'; // maps DB row to app type
import { type Review } from '../../types/models';

interface GetArticleReviewStatusResponse {
  review: Review;
}

export const getArticleReviewStatus = async ({
  reportId,
  articleId,
}: {
  reportId: number;
  articleId: number;
}): Promise<GetArticleReviewStatusResponse> => {
  const result = await supabase
    .from('review')
    .select('*')
    .eq('report_id', reportId)
    .eq('article_id', articleId)
    .order('reviewed_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (result.error) {
    throw new Error(
      `Error fetching review status report: ${reportId} | article: ${articleId} – ${result.error.message}`
    );
  }

  if (!result.data) {
    return {
      review: {
        id: 0,
        articleId: articleId,
        reportId: reportId,
        reviewedAt: new Date(),
        reviewedBy: '',
        reviewStatus: 'pending',
      } as Review,
    };
  }

  return { review: toReview(result.data) };
};
