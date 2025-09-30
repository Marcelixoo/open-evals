import { Pen } from 'lucide-react';

import { useUsername } from '@/context/username';

import { toggleReviewStatus, type Article, type Review, type Tag } from '@/types/models';

import { useArticleReview } from '@/hooks/use-article-review';

import { Card } from '@/components/card';
import { Button } from '@/components/ui/button';

import { ReviewStatus } from '@/blocks/ReviewStatus';
import { MetadataTable } from '@/blocks/MetadataTable';
import { SelectedTags, Tags } from '@/blocks/Tags';
import { AnnotationSection } from '@/blocks/ArticleAnnotations';

type ArticleInfoProps = {
  articleToDisplay: Article;
  onArticleStatusUpdated: (articleId: number, status: string) => void;
  selectedTags: Tag[];
  allTags: Tag[];
  onNewTagAdded: (tagName: string) => Promise<void>;
  onTagSelected: (tag: Tag, selected: boolean) => Promise<void>;
  loadingTags: boolean;
};

export function ArticleInfo({
  articleToDisplay,
  onArticleStatusUpdated,
  selectedTags,
  allTags,
  onNewTagAdded,
  onTagSelected,
}: ArticleInfoProps) {
  const { username } = useUsername();
  const { review, onReviewStatusChange, status } = useArticleReview(articleToDisplay, username);
  return (
    <section id="article-information" className="flex flex-col gap-4 col-span-1 lg:col-span-2">
      <Card title="Size information">
        <AnnotationSection
          articleId={articleToDisplay.articleId}
          type="SIZE"
          aiPrediction={articleToDisplay.predictedSize || 'N/A'}
          workerAssignment={articleToDisplay.realSize || articleToDisplay.groundtruth || 'N/A'}
        />
      </Card>

      <Card title="Fit information">
        <AnnotationSection
          articleId={articleToDisplay.articleId}
          type="FIT"
          aiPrediction={articleToDisplay.predictedFit || 'N/A'}
          workerAssignment={articleToDisplay.realFit || 'N/A'}
        />
      </Card>

      <Card title="Material composition">
        <AnnotationSection
          articleId={articleToDisplay.articleId}
          type="MATERIAL_COMPOSITION"
          aiPrediction={articleToDisplay.predictedMaterialComposition || 'N/A'}
          workerAssignment={articleToDisplay.realMaterialComposition || 'N/A'}
        />
      </Card>

      <Card title="Assigned tags">
        <div className="relative w-full py-2">
          <div className="flex items-center justify-between relative w-[85%] min-h-8">
            <SelectedTags key={articleToDisplay?.id} selected={selectedTags} />
          </div>

          <Tags
            all={allTags}
            selected={selectedTags}
            onTagSelected={onTagSelected}
            onNewTagAdded={onNewTagAdded}
          >
            <Button variant="ghost" size="icon" className="absolute right-4 top-1">
              <Pen className="w-4 h-4" />
            </Button>
          </Tags>
        </div>
      </Card>

      <Card title="Review status">
        <div className="flex items-center justify-between relative w-full">
          <ReviewStatus
            key={articleToDisplay?.id}
            review={review}
            loading={status.isLoading}
            onReviewStatusChange={(review: Review) => {
              onReviewStatusChange(review);
              const newReview = toggleReviewStatus(review);
              onArticleStatusUpdated(review.articleId, newReview.reviewStatus);
            }}
          />
        </div>
      </Card>

      <Card title="Raw prediction" isCollapsible={true} opened={true}>
        <MetadataTable
          caption="Raw output from Gemini."
          json={articleToDisplay.rawPrediction}
          withSortedKeys={false}
        />
      </Card>

      <Card title="Additional metadata" isCollapsible={true} opened={true}>
        <MetadataTable
          caption="A list of metadata extracted from the predictions."
          json={articleToDisplay.metadata}
        />
      </Card>
    </section>
  );
}
