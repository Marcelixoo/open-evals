import { type Article, type Comment } from '../../types/models';
import { toComment } from '../client/mappers';
import { supabase } from '../client/supabaseClient';

interface GetCommentsByArticleResponse {
  articleId: number;
  comments: Comment[];
}

export const getCommentsByArticle = async (
  article: Article
): Promise<GetCommentsByArticleResponse> => {
  const result = await supabase.from('comment').select('*').eq('article_id', article.id);

  if (!result.data || result.data.length === 0) {
    return { articleId: article.id, comments: [] };
  }

  return {
    articleId: article.id,
    comments: result.data.map((commentRow) => toComment(commentRow)),
  };
};
