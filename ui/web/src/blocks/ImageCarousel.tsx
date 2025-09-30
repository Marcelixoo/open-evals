import { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';

const PreviousButton = ({
  onClick,
  isFirstEntry,
}: {
  onClick: () => void;
  isFirstEntry: boolean;
}) => (
  <Button
    onClick={onClick}
    disabled={isFirstEntry}
    variant="secondary"
    size="icon"
    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full"
    aria-label="Previous Image"
  >
    <ChevronLeft />
  </Button>
);

const NextButton = ({ onClick, isLastEntry }: { onClick: () => void; isLastEntry: boolean }) => (
  <Button
    onClick={onClick}
    disabled={isLastEntry}
    variant="secondary"
    size="icon"
    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full"
    aria-label="Next Image"
  >
    <ChevronRight />
  </Button>
);

type ImageCarouselProps = {
  imageUrls: string[];
  caption: string;
};

export const ImageCarousel = ({ imageUrls, caption }: ImageCarouselProps) => {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCarouselIndex(0); // Reset carousel when images change
  }, [imageUrls]);

  const onPrev = () => setCarouselIndex((i) => i - 1);
  const onNext = () => setCarouselIndex((i) => i + 1);

  const hasMultipleImages = imageUrls.length > 1;

  return (
    <div className="relative mb-4 group overflow-hidden border-border border-1 rounded-xl max-h-[60vh]">
      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogTrigger asChild>
          <div className="relative w-full aspect-[3/4] bg-muted">
            <img
              src={imageUrls[carouselIndex]}
              alt={caption}
              onClick={() => setZoomed(true)}
              onLoad={() => setLoaded(true)}
              className={`w-full h-auto cursor-zoom-in object-contain transition-opacity duration-300 ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </DialogTrigger>
        <DialogContent className="min-w-full w-screen h-screen p-0 bg-transparent border-none overflow-scroll">
          <div className="w-full">
            <img
              src={imageUrls[carouselIndex]}
              alt={caption}
              className="w-full h-auto object-contain cursor-zoom-out"
              onClick={() => setZoomed(false)}
            />
          </div>
          {hasMultipleImages && (
            <CarouselControls
              zoomed={zoomed}
              carouselIndex={carouselIndex}
              onNext={onNext}
              onPrev={onPrev}
              total={imageUrls.length}
            />
          )}
        </DialogContent>
      </Dialog>

      {hasMultipleImages && (
        <CarouselControls
          zoomed={zoomed}
          carouselIndex={carouselIndex}
          onNext={onNext}
          onPrev={onPrev}
          total={imageUrls.length}
        />
      )}
    </div>
  );
};

const CarouselControls = ({
  carouselIndex,
  total,
  onNext,
  onPrev,
  zoomed = false,
}: {
  carouselIndex: number;
  total: number;
  zoomed: boolean;
  onNext: () => void;
  onPrev: () => void;
}) => (
  <>
    <PreviousButton onClick={onPrev} isFirstEntry={carouselIndex === 0} />
    <NextButton onClick={onNext} isLastEntry={carouselIndex === total - 1} />
    {!zoomed && (
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 shadow-md bg-background rounded-full font-semibold text-foreground">
        {carouselIndex + 1} / {total}
      </div>
    )}
  </>
);

type NavigationFooterProps = {
  onBack: () => void;
  onNext: () => void;
  onSetCurrentIndex: (index: number) => void;
  currentIndex: number;
  totalItems: number;
};

export const ImageCarouselFooter = ({
  onBack,
  onNext,
  onSetCurrentIndex,
  currentIndex,
  totalItems,
}: NavigationFooterProps) => {
  const [inputValue, setInputValue] = useState((currentIndex + 1).toString());

  useEffect(() => {
    setInputValue((currentIndex + 1).toString());
  }, [currentIndex]);

  const handleBlur = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(totalItems, parsed));
      onSetCurrentIndex(clamped - 1);
    } else {
      setInputValue((currentIndex + 1).toString()); // Reset if invalid
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <footer className="flex items-center justify-between p-4 my-0 rounded-lg bg-dark-panel">
      <Button variant="outline" onClick={onBack} disabled={currentIndex === 0}>
        BACK
      </Button>
      <span className="flex items-center font-semibold text-muted-text">
        Item &nbsp;
        <Input
          type="text"
          inputMode="numeric"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          min="1"
          max={totalItems}
          className="rounded-md p-1 w-[4ch] min-w-[4ch] text-center focus:w-[5ch] transition-all duration-100"
        />
        &nbsp; of {totalItems}
      </span>
      <Button variant="default" onClick={onNext} disabled={currentIndex === totalItems - 1}>
        NEXT
      </Button>
    </footer>
  );
};
