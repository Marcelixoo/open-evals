import { type Tag } from '../../types/models';
import { toTag } from '../client/mappers';
import { supabase } from '../client/supabaseClient';

interface GetAllTagsResponse {
  tags: Tag[];
}

export const getAllTags = async (): Promise<GetAllTagsResponse> => {
  /**
   * Retrieves all available tags in the system.
   *
   * @returns A promise that resolves with an array of tags
   */

  const result = await supabase.from('tag').select('*');

  if (!result.data || result.data.length === 0) {
    return { tags: [] };
  }

  return {
    tags: result.data.map((tagRow) => toTag(tagRow)),
  };
};
