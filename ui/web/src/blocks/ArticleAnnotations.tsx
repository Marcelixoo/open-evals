import { useState, type ReactNode } from 'react';
import { Pen, X } from 'lucide-react';
import { cn } from '@/lib/utils';

import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { useAnnotations } from '@/hooks/use-annotations';
import { type AnnotationType } from '@/types/models';
import { getPlaceholder, getDescription } from '@/utils/validations';

type ArticleAnnotationsProps = {
  articleId: string;
  type: AnnotationType;
  placeholder?: string;
  description?: string;
  title?: string;
};

export function ArticleAnnotations({
  articleId,
  type,
  placeholder,
  description,
  title,
}: ArticleAnnotationsProps) {
  const { annotations, onNewAnnotationAdded, onAnnotationRemoved } = useAnnotations(
    articleId,
    type
  );

  return (
    <div className="relative w-full">
      <div className="flex items-center justify-between min-h-8 w-[85%]">
        <AnnotationList annotations={annotations} onAnnotationRemoved={onAnnotationRemoved} />
      </div>
      <NewAnnotationForm
        type={type}
        onNewAnnotationAdded={onNewAnnotationAdded}
        placeholder={placeholder}
        description={description}
        title={title}
      >
        <Button variant="ghost" size="icon" className="absolute right-0 bottom-0 text-foreground">
          <Pen className="w-4 h-4" />
        </Button>
      </NewAnnotationForm>
    </div>
  );
}

function AnnotationList({
  annotations = [],
  onAnnotationRemoved,
}: {
  annotations?: Array<{ id: number; value: string; displayValue: string; type: AnnotationType }>;
  onAnnotationRemoved: (annotation: {
    id: number;
    value: string;
    displayValue: string;
    type: AnnotationType;
  }) => void;
}) {
  return (
    <ul className="flex flex-wrap gap-1 items-center">
      {annotations.map((annotation, index) => (
        <li key={annotation.id || index} className="flex items-center gap-1">
          <span className="text-xs flex gap-1 items-center font-semibold text-foreground bg-secondary pl-2 pr-1 py-0.5 rounded-full">
            {annotation.displayValue}
            <X
              className="w-3 h-3 p-0.25 hover:bg-background/50 rounded-full cursor-pointer text-foreground"
              onClick={() => onAnnotationRemoved(annotation)}
            />
          </span>
        </li>
      ))}
      {annotations.length === 0 && (
        <p className="text-sm text-muted-foreground">No annotations added</p>
      )}
    </ul>
  );
}

type PredictionCardProps = {
  children: ReactNode;
  title: string;
  className?: string;
};

export function PredictionCard({ title, children, className = '' }: PredictionCardProps) {
  return (
    <div className={cn('p-4', className)}>
      <p className="text-sm text-muted-foreground line-clamp-1">{title}</p>
      <div className="py-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

type AnnotationSectionProps = {
  articleId: string;
  type: AnnotationType;
  aiPrediction?: string | string[];
  workerAssignment?: string | string[];
};

const DEFAULT_ANNOTATION_VALUE = 'N/A';

export function AnnotationSection({
  articleId,
  type,
  aiPrediction = DEFAULT_ANNOTATION_VALUE,
  workerAssignment = DEFAULT_ANNOTATION_VALUE,
}: AnnotationSectionProps) {
  const render = (input: string | string[], colors: string) => {
    if (Array.isArray(input) && input.length > 0) {
      return input.map((prediction, index) => (
        <span
          className={`text-xs text-foreground font-semibold ${colors} px-2 py-0.5 rounded-full mr-2`}
          key={index}
        >
          {prediction.toUpperCase()}
        </span>
      ));
    }

    if (Array.isArray(input) && input.length == 0) {
      return (
        <span
          className={`text-xs text-foreground font-semibold ${colors} px-2 py-0.5 rounded-full mr-2`}
        >
          {DEFAULT_ANNOTATION_VALUE}
        </span>
      );
    }

    return (
      <span className={`text-xs text-foreground font-semibold ${colors} px-2 py-0.5 rounded-full`}>
        {!Array.isArray(input) && input.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="flex flex-col relative">
      <div className="grid grid-cols-2 gap-4">
        <PredictionCard title="Predicted by AI">
          {render(aiPrediction, 'bg-primary')}
        </PredictionCard>
        <PredictionCard title="Assigned by Worker">
          {render(workerAssignment, 'bg-secondary')}
        </PredictionCard>
      </div>
      <PredictionCard title="Annotations" className="rounded-lg border bg-card shadow">
        <ArticleAnnotations articleId={articleId} type={type} />
      </PredictionCard>
    </div>
  );
}

type NewAnnotationFormProps = {
  children?: ReactNode;
  type: AnnotationType;
  onNewAnnotationAdded: (value: string) => void;
  placeholder?: string;
  description?: string;
  title?: string;
};

function NewAnnotationForm({
  children,
  type,
  onNewAnnotationAdded,
  placeholder,
  description,
  title,
}: NewAnnotationFormProps) {
  const [annotationInput, setAnnotationInput] = useState<string>('');

  const defaultPlaceholder = getPlaceholder(type);
  const defaultDescription = getDescription(type);
  const defaultTitle = getDefaultTitle(type);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (annotationInput.trim() === '') {
      return;
    }

    onNewAnnotationAdded(annotationInput.trim());
    setAnnotationInput('');
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="max-w-screen max-h-screen"
        align="center"
        sideOffset={8}
        avoidCollisions
        collisionPadding={16}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">{title || defaultTitle}</h4>
            <p className="text-muted-foreground text-xs">{description || defaultDescription}</p>
          </div>
          <Separator />
          <div className="space-y-2">
            <form onSubmit={onSubmit} className="flex items-center gap-3">
              <Input
                type="text"
                value={annotationInput || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setAnnotationInput(value);
                }}
                size={480}
                placeholder={placeholder || defaultPlaceholder}
              />
              <Button type="submit" disabled={annotationInput.trim() === ''}>
                Save
              </Button>
            </form>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function getDefaultTitle(type: AnnotationType): string {
  switch (type) {
    case 'SIZE':
      return 'Add alternative size';
    case 'MATERIAL_COMPOSITION':
      return 'Add material composition';
    case 'FIT':
      return 'Add fit information';
    default:
      return 'Add annotation';
  }
}
