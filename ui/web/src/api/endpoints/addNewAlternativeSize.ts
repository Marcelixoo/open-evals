import { addNewAnnotation } from './addNewAnnotation';
import type { Size } from '@/types/models';

type AddNewAlternativeSizeResponse = {
  size: Size;
};

export const addNewAlternativeSize = async (
  username: string,
  articleId: string,
  system: string,
  size: string
): Promise<AddNewAlternativeSizeResponse> => {
  const value = `${system}: ${size}`;
  const metadata = { system };

  const { annotation } = await addNewAnnotation(articleId, 'SIZE', value, metadata, username);

  const sizeData: Size = {
    id: annotation.id,
    articleId: annotation.articleId,
    system,
    value: size,
    createdAt: annotation.createdAt,
    annotatedBy: annotation.annotatedBy,
  };

  return { size: sizeData };
};
