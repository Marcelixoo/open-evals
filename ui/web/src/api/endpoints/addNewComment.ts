import { type Article, type Comment } from '../../types/models';
import { toComment } from '../client/mappers';
import { supabase } from '../client/supabaseClient';

interface addNewCommentResponse {
  comment: Comment;
}

export const addNewComment = async (
  article: Article,
  username: string,
  commentText: string
): Promise<addNewCommentResponse> => {
  const value = {
    username: username,
    comment_text: commentText,
    article_id: article.id,
  };
  const result = await supabase.from('comment').insert(value).select().single();

  if (!result.data || result.data === null) {
    throw new Error('Failed to add comment');
  }

  return { comment: toComment(result.data) };
};
