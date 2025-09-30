import { type Tag } from '@/types/models';
import { toTag } from '@/api/client/mappers';
import { supabase } from '@/api/client/supabaseClient';
import { generateColorFromString } from '@/utils/colors';

interface addNewTagResponse {
  tag: Tag;
}

export const addNewTag = async (tagName: string): Promise<addNewTagResponse> => {
  /**
   * Adds a new tag into the system.
   *
   * @param tagName - the desired name for the tag to be added
   * @returns A promise that resolves with the newly created tag
   */

  const value = {
    name: tagName,
    color: generateColorFromString(tagName),
  };

  const result = await supabase.from('tag').insert(value).select().single();

  if (!result.data || result.data === null) {
    throw new Error('Failed to add tag');
  }

  return { tag: toTag(result.data) };
};
