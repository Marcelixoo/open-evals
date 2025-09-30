import { CheckCheckIcon, Loader } from 'lucide-react';

import type { Review } from '@/types/models';

import { Button } from '@/components/ui/button';

import { toDisplayStringFull, toDisplayStringShort } from '@/utils/date';
import { toast } from 'sonner';

export function ReviewStatus({
  review,
  onReviewStatusChange,
  loading,
}: {
  loading: boolean;
  review: Review | null;
  onReviewStatusChange: (review: Review) => void;
}) {
  const Loading = () => (
    <div className="flex items-center gap-8">
      <Button variant="outline" disabled={true}>
        <Loader className="animate-spin h-4 w-4" />
      </Button>
      <p className="text-sm text-muted-foreground">Loading article review.</p>
    </div>
  );

  const Pending = ({ review }: { review: Review }) => (
    <div className="flex items-center gap-8">
      <Button
        variant="outline"
        onClick={() => {
          onReviewStatusChange(review);
          toast.success('Article marked as reviewed on ' + toDisplayStringFull(new Date()));
        }}
      >
        Review
      </Button>
      <p className="text-sm text-muted-foreground">Mark this article as reviewed.</p>
    </div>
  );

  const Reviewed = ({ review }: { review: Review }) => (
    <>
      <span className="text-muted-foreground text-sm flex items-center gap-2">
        Reviewed by {review.reviewedBy} on {toDisplayStringShort(review.reviewedAt)}
        <CheckCheckIcon className="text-green-400 dark:text-green-500" size="18" />
      </span>
      <Button
        variant="destructive"
        onClick={() => {
          onReviewStatusChange(review);
          toast.info('Article marked as pending on ' + toDisplayStringFull(new Date()));
        }}
      >
        Undo
      </Button>
    </>
  );

  if (loading) return <Loading />;

  if (!review) return null;

  return review?.reviewStatus === 'pending' ? (
    <Pending review={review} />
  ) : (
    <Reviewed review={review} />
  );
}
