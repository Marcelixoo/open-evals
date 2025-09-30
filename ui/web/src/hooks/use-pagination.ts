import { useState, useCallback } from 'react';
import type { Article } from '@/types/models';

export type PaginationResult = {
  currentIndex: number;
  handleNext: () => void;
  handleBack: () => void;
  setCurrentIndex: (index: number) => void;
};

export function usePagination(items: Article[]): PaginationResult {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : prev));
  }, [items.length]);

  const handleBack = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  return {
    currentIndex,
    handleNext,
    handleBack,
    setCurrentIndex,
  };
}
