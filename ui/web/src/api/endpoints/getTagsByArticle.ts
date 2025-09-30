import { type Tag } from '@/types/models';
import { toTag } from '@/api/client/mappers';
import { supabase } from '@/api/client/supabaseClient';

interface GetTagsByArticleResponse {
  articleId: number;
  tags: Tag[];
}

export const getTagsByArticle = async (articleId: number): Promise<GetTagsByArticleResponse> => {
  /**
   * Retrieves all tags assigned to a specific article.
   *
   * @param article - The article for which to retrieve tags
   * @returns A promise that resolves with the article id and an array of tags assigned to it
   */

  const result = await supabase
    .from('tag_article')
    .select(
      `
    tag:tag_id (
      id,
      name,
      color,
      created_at
    )
      `
    )
    .eq('article_id', articleId);

  if (!result.data || result.data.length === 0) {
    return { articleId: articleId, tags: [] };
  }

  return {
    articleId: articleId,
    tags: result.data.map((tagRow) => toTag(tagRow['tag'])),
  };
};
