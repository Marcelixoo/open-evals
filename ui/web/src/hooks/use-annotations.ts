import { useCallback, useEffect, useState } from 'react';

import { toast } from 'sonner';

import { addNewAnnotation } from '@/api/endpoints/addNewAnnotation';
import { removeAnnotation } from '@/api/endpoints/removeAnnotation';

import { type Annotation, type AnnotationType } from '@/types/models';
import { getArticleAnnotations } from '@/api/endpoints/getArticleAnnotations';
import { useUsername } from '@/context/username';
import { normalizeAnnotationValue, parse } from '@/utils/validations';

type AnnotationData = {
  id: number;
  value: string;
  displayValue: string;
  type: AnnotationType;
};

export const useAnnotations = (articleId: string, type: AnnotationType) => {
  const { username } = useUsername();
  const [annotations, setAnnotations] = useState<AnnotationData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const { annotations } = await getArticleAnnotations(articleId, type);
      console.log({ annotations });
      setAnnotations(
        annotations.map((annotation: Annotation) => ({
          id: annotation.id,
          value: annotation.value,
          displayValue: annotation.value,
          type: annotation.type,
          annotatedBy: annotation.annotatedBy,
        }))
      );
    } catch (err) {
      setError(`Failed to fetch ${getTypeDisplayName(type).toLowerCase()} annotations: ${err}`);
      return;
    } finally {
      setLoading(false);
    }
  }, [articleId, type]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch();
  }, [fetch, articleId, type]);

  const onNewAnnotationAdded = async (value: string) => {
    if (value.trim() === '') {
      return;
    }

    const normalizedValue = normalizeAnnotationValue(value, type);
    console.log({ value, normalizedValue, type });

    const parsed = parse(normalizedValue, type);
    let metadata: Record<string, unknown> | undefined;

    if (typeof parsed === 'object') {
      metadata = { ...parsed };
    }

    try {
      const { annotation } = await addNewAnnotation(
        articleId,
        type,
        normalizedValue,
        metadata,
        username
      );
      const newAnnotation = {
        id: annotation.id,
        value: annotation.value,
        displayValue: annotation.value,
        type: annotation.type,
      };
      setAnnotations((prev) => [...prev, newAnnotation]);

      toast.success(`${getTypeDisplayName(type)} added successfully!`, {
        description: `"${newAnnotation.displayValue}" has been added.`,
        duration: 3000,
        style: { backgroundColor: 'var(--success)', color: 'var(--success-foreground)' },
      });
    } catch (err) {
      toast.error(`Failed to add ${getTypeDisplayName(type).toLowerCase()}: ${err}`, {
        description: 'Please try again later.',
        duration: 5000,
        style: { backgroundColor: 'var(--error)', color: 'var(--error-foreground)' },
      });
      return;
    }
  };

  const onAnnotationRemoved = async (annotation: AnnotationData) => {
    try {
      await removeAnnotation(annotation.id);
      toast.success(`${getTypeDisplayName(type)} removed: ${annotation.displayValue}`, {
        id: `removing-annotation-${annotation.id}`,
        duration: 3000,
        style: { backgroundColor: 'var(--success)', color: 'var(--success-foreground)' },
      });
      await fetch();
    } catch (err) {
      toast.error(
        `Failed to remove ${getTypeDisplayName(type).toLowerCase()}: ${annotation.displayValue} - ${err}`,
        {
          description: 'Please try again later.',
          duration: 3000,
          style: { backgroundColor: 'var(--error)', color: 'var(--error-foreground)' },
        }
      );
      return;
    }
  };

  return {
    error,
    loading,
    annotations,
    onNewAnnotationAdded,
    onAnnotationRemoved,
    refresh: fetch,
  };
};

function getTypeDisplayName(type: AnnotationType): string {
  switch (type) {
    case 'SIZE':
      return 'Size';
    case 'MATERIAL_COMPOSITION':
      return 'Material composition';
    case 'FIT':
      return 'Fit';
    default:
      return 'Annotation';
  }
}
