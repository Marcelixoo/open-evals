import type {
  Article,
  Comment,
  Tag,
  Report,
  Review,
  Size,
  Annotation,
  AnnotationType,
  AnnotationMetadata,
} from '@/types/models';
import type { Row, FunctionRow } from '@/types/supabase';
import { parseUrlArray } from '@/utils/parseUrlArray';

export function toArticle(
  row: FunctionRow<'article_with_latest_review_status_v2'>,
  tags: Tag[]
): Article {
  const predictedMaterialComposition = row.predicted_material_composition
    ? row.predicted_material_composition.split(',').map((s) => s.trim())
    : null;
  const realMaterialComposition = row.real_material_composition
    ? row.real_material_composition.split(',').map((s) => s.trim())
    : null;

  return {
    id: row.id,
    articleId: row.uuid_sku,
    reportId: row.report_id || null,
    rawPrediction: row.raw_prediction,
    predictedSize: row.predicted_size,
    realSize: row.real_size || row.groundtruth_size,
    predictedMaterialComposition: predictedMaterialComposition,
    realMaterialComposition: realMaterialComposition,
    predictedFit: row.predicted_fit,
    realFit: row.real_fit,
    groundtruth: row.groundtruth_size,
    metadata: JSON.stringify(row.extra_metadata),
    pictures: parseUrlArray(row.care_label_image_url),
    createdAt: new Date(row.created_at),
    prompt: row.prompt,
    status: row.status,
    tags: tags || [],
  };
}

export function toComment(row: Row<'comment'>): Comment {
  return {
    articleId: row.article_id,
    commentText: row.comment_text,
    createdAt: new Date(row.created_at),
    id: row.id,
    username: row.username,
  };
}

export function toTag(row: Row<'tag'>): Tag {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
  };
}

export function toReport(row: Row<'report'>): Report {
  return {
    id: row.id,
    prompt: row.prompt || '',
    filename: row.filename,
    createdAt: new Date(row.created_at),
  };
}

export function toReview(row: Row<'review'>): Review {
  return {
    id: row.id,
    articleId: row.article_id,
    reportId: row.report_id,
    reviewedAt: new Date(row.reviewed_at),
    reviewedBy: row.reviewed_by,
    reviewStatus: row.review_status as Review['reviewStatus'],
  };
}

export function toSize(row: Row<'annotation'>): Size {
  const [system, value] = row.value.split(/:\s*/);

  return {
    id: row.id,
    articleId: row.article_id,
    createdAt: new Date(row.created_at),
    annotatedBy: row.annotated_by,
    system,
    value,
  };
}

export function toAnnotation(row: Row<'annotation'>): Annotation {
  return {
    id: row.id,
    articleId: row.article_id,
    type: row.type as AnnotationType,
    value: row.value,
    metadata: row.metadata as AnnotationMetadata,
    annotatedBy: row.annotated_by,
    createdAt: new Date(row.created_at),
  };
}
