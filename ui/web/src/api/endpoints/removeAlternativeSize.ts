import { removeAnnotation } from './removeAnnotation';

export const removeAlternativeSize = async (sizeId: number): Promise<void> => {
  await removeAnnotation(sizeId);
};
