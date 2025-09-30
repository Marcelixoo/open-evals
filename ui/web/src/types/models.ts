export interface Article {
  id: number;
  articleId: string;
  reportId: number | null;
  rawPrediction: string;
  predictedSize: string | null;
  predictedMaterialComposition: string[] | null;
  predictedFit: string | null;
  realSize: string | null;
  realMaterialComposition: string[] | null;
  realFit: string | null;
  groundtruth: string | null;
  metadata: string;
  pictures: string[];
  createdAt: Date;
  prompt: string | null;
  status: string;
  tags: Tag[];
}

export interface Comment {
  articleId: number;
  commentText: string | null;
  createdAt: Date;
  id: number;
  username: string | null;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface Report {
  id: number;
  prompt: string;
  filename: string;
  createdAt: Date;
}

export interface Review {
  id: number;
  articleId: number;
  reportId: number;
  reviewedAt: Date;
  reviewedBy: string;
  reviewStatus: 'pending' | 'reviewed';
}

export function toggleReviewStatus(review: Review): Review {
  return {
    ...review,
    reviewStatus: review.reviewStatus === 'pending' ? 'reviewed' : 'pending',
  };
}

export type Size = {
  id: number;
  articleId: string;
  system: string;
  value: string;
  createdAt: Date;
  annotatedBy: string | null;
};

export function sizeToString(size: Size): string {
  return `${size.system}: ${size.value}`;
}

export type AnnotationType = 'SIZE' | 'MATERIAL_COMPOSITION' | 'FIT';

export type AnnotationMetadata = Record<string, unknown> | null;

export interface Annotation {
  id: number;
  articleId: string;
  type: AnnotationType;
  value: string;
  metadata: AnnotationMetadata;
  annotatedBy: string | null;
  createdAt: Date;
}

export function annotationToString(annotation: Annotation): string {
  switch (annotation.type) {
    case 'SIZE':
      return annotation.metadata?.system
        ? `${annotation.metadata.system}: ${annotation.value.split(': ')[1] || annotation.value}`
        : annotation.value;
    default:
      return annotation.value;
  }
}

export function getAnnotationDisplayTitle(type: AnnotationType): string {
  switch (type) {
    case 'SIZE':
      return 'Size information';
    case 'MATERIAL_COMPOSITION':
      return 'Material composition';
    case 'FIT':
      return 'Fit information';
    default:
      return 'Annotation';
  }
}

export function getAnnotationActionLabel(type: AnnotationType): string {
  switch (type) {
    case 'SIZE':
      return 'Annotate size';
    case 'MATERIAL_COMPOSITION':
      return 'Annotate material';
    case 'FIT':
      return 'Annotate fit';
    default:
      return 'Annotate';
  }
}
