import { ComposableCard, ComposableCardBody, ComposableCardHeader } from '@/components/card';

import type { Article, Report } from '@/types/models';

import { ArticleActions } from '@/blocks/ArticleActions';
import { ImageCarousel, ImageCarouselFooter } from '@/blocks/ImageCarousel';

type ArticlePreviewProps = {
  articleToDisplay: Article;
  report: Report;
  total: number;
  currentIndex: number;
  onCurrentIndexChage: (newIndex: number) => void;
  onNext: () => void;
  onBack: () => void;
};

export function ArticlePreview({
  articleToDisplay,
  report,
  total,
  currentIndex,
  onCurrentIndexChage,
  onNext,
  onBack,
}: ArticlePreviewProps) {
  return (
    <section id="article-preview" className="flex flex-col col-span-1 lg:col-span-3 sticky top-0">
      <ComposableCard>
        <ComposableCardHeader>
          <h3 className="font-semibold text-xl text-foreground">Article preview</h3>
          {/* Mobile-only Size Prediction in Header */}
          <div className="lg:hidden flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">AI</span>
              <span className="text-xs font-semibold text-white bg-primary px-2 py-0.5 rounded-full">
                {articleToDisplay.predictedSize || 'N/A'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Human</span>
              <span className="text-xs font-semibold text-accent bg-foreground px-2 py-0.5 rounded-full">
                {articleToDisplay.realSize || articleToDisplay.groundtruth || 'N/A'}
              </span>
            </div>
          </div>
          <ArticleActions
            key={articleToDisplay.articleId}
            prompt={articleToDisplay.prompt || report?.prompt}
            articleToDisplay={articleToDisplay}
          />
        </ComposableCardHeader>
        <ComposableCardBody>
          <ImageCarousel
            key={articleToDisplay.articleId}
            imageUrls={articleToDisplay.pictures}
            caption={`Picture of article ${articleToDisplay.articleId}`}
          />
          <ImageCarouselFooter
            onBack={onBack}
            onNext={onNext}
            onSetCurrentIndex={onCurrentIndexChage}
            currentIndex={currentIndex}
            totalItems={total}
          />
        </ComposableCardBody>
      </ComposableCard>
    </section>
  );
}
