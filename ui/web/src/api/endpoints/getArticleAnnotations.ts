import { supabase } from '@/api/client/supabaseClient';
import { toAnnotation } from '@/api/client/mappers';

import type { Annotation, AnnotationType } from '@/types/models';

export const getArticleAnnotations = async (
  articleId: string,
  type: AnnotationType
): Promise<{ annotations: Annotation[] }> => {
  const { data, error } = await supabase
    .from('annotation')
    .select('*')
    .eq('article_id', articleId)
    .eq('type', type);

  if (error) {
    throw new Error(`Error fetching annotations for article ${articleId}: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return { annotations: [] };
  }

  return { annotations: data.map((row) => toAnnotation(row)) };
};
