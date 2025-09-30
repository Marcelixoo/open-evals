import { supabase } from '../client/supabaseClient';

interface assignTagToArticleResponse {
  articleId: number;
  tagId: number;
}

export const assignTagToArticle = async (
  articleId: number,
  tag_id: number,
  selected: boolean
): Promise<assignTagToArticleResponse> => {
  /**
   *	Assigns or removes a tag from the given article. Depending on the selected flag,
   * either assigns the specified tag to the article or removes it. This makes
   * the operation idempotent.
   *
   *	@param article - The article object to modify.
   *	@param tag_id - The unique ID of the tag to assign or remove.
   *	@param selected - If true, the tag will be assigned; if false, the tag will be removed.
   *	@returns A promise that resolves with the result of the operation, including articleId and
   * tagId.
   */

  const value = {
    tag_id: tag_id,
    article_id: articleId,
  };

  if (selected) {
    // If the tag is selected by the user, we insert it into the tag_article table
    const result = await supabase.from('tag_article').insert(value).select().single();

    if (!result.data || result.data === null) {
      throw new Error('Failed to assign tag to article');
    }

    return { articleId: result.data.article_id, tagId: result.data.tag_id };
  }

  // Otherwise we remove it from the tag_article table
  const result = await supabase
    .from('tag_article')
    .delete()
    .eq('tag_id', tag_id)
    .eq('article_id', articleId)
    .select()
    .single();

  if (!result.data || result.data === null) {
    throw new Error('Failed to remove tag from article');
  }

  return { articleId: result.data.article_id, tagId: result.data.tag_id };
};
