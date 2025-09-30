import { ArticleAnnotations, AnnotationSection } from '@/blocks/ArticleAnnotations';

export function ArticleAlternativeSizes({ articleId }: { articleId: string }) {
  return <ArticleAnnotations articleId={articleId} type="SIZE" />;
}

export const SizeCard = AnnotationSection;
