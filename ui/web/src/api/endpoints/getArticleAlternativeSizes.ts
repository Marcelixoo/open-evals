import { getArticleAnnotations } from './getArticleAnnotations';
import type { Size } from '@/types/models';

export const getArticleAlternativeSizes = async (articleId: string): Promise<{ sizes: Size[] }> => {
  const { annotations } = await getArticleAnnotations(articleId, 'SIZE');

  const sizes: Size[] = annotations.map((annotation) => {
    const system = annotation.metadata?.system || 'UNKNOWN';
    const value = annotation.value.split(': ')[1] || annotation.value;

    return {
      id: annotation.id,
      articleId: annotation.articleId,
      system: system as string,
      value,
      createdAt: annotation.createdAt,
      annotatedBy: annotation.annotatedBy,
    };
  });

  return { sizes };
};
