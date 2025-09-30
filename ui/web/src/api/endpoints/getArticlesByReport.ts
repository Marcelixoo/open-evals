import { supabase } from '@/api/client/supabaseClient';
import { toArticle, toTag } from '@/api/client/mappers';
import { type Article, type Tag } from '@/types/models';
import type { FunctionArgs, FunctionReturn } from '@/types/supabase';

type ArticleWithReviewStatusAndTags = Article & {
  status: string;
  tags: Tag[];
};

interface GetArticlesByReportResponse {
  articles: ArticleWithReviewStatusAndTags[];
}

export type ArticlesByReport = FunctionReturn<'article_with_latest_review_status_v2'>;
type ArticlesByReportArgs = FunctionArgs<'article_with_latest_review_status_v2'>;

export const getArticlesByReport = async (
  reportId: number
): Promise<GetArticlesByReportResponse> => {
  const articlesResponse = await supabase
    .rpc('article_with_latest_review_status_v2', {
      report_id_input: reportId,
    } satisfies ArticlesByReportArgs)
    .order('id', { ascending: true });

  if (articlesResponse.error) {
    throw new Error(
      `Couldn't fetch articles for report (${reportId}), got ${articlesResponse.error}`
    );
  }

  if (!articlesResponse.data || articlesResponse.data.length === 0) {
    return { articles: [] };
  }

  const articleIds = articlesResponse.data.map((article) => article.id);
  const tagsByArticleResponse = await supabase
    .from('tag_article')
    .select(
      `
      article_id,
      tag:tag_id (
        id,
        name,
        color,
        created_at
      )
      `
    )
    .in('article_id', articleIds);

  return {
    articles: articlesResponse.data.map((row) =>
      toArticle(
        row,
        tagsByArticleResponse.data
          ?.filter((tagResponse) => tagResponse.article_id === row.id)
          .map((tagResponse) => toTag(tagResponse.tag)) || []
      )
    ),
  };
};
