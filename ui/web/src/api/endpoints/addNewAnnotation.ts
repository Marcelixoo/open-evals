import { supabase } from '@/api/client/supabaseClient';
import { toAnnotation } from '@/api/client/mappers';

import type { Annotation, AnnotationType } from '@/types/models';

export const addNewAnnotation = async (
  articleId: string,
  type: AnnotationType,
  value: string,
  metadata?: Record<string, unknown>,
  annotatedBy?: string
): Promise<{ annotation: Annotation }> => {
  const { data, error } = await supabase
    .from('annotation')
    .insert([
      {
        article_id: articleId,
        type,
        value,
        metadata: JSON.stringify(metadata) || null,
        annotated_by: annotatedBy || null,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Error adding annotation: ${error.message}`);
  }

  if (!data) {
    throw new Error('No data returned from annotation creation');
  }

  return { annotation: toAnnotation(data) };
};
