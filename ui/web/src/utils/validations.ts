import type { AnnotationType } from '@/types/models';

const SIZE_TAG_RE = /^(?<system>[A-Z]{1,4}):\s*(?<value>[A-Za-z0-9.+-]+)$/;

export const validateAnnotation = (value: string, type: AnnotationType): boolean => {
  switch (type) {
    case 'SIZE':
      return isValidSizeTag(normalizeSize(value));
    case 'MATERIAL_COMPOSITION':
      return isValidMaterialComposition(value);
    case 'FIT':
      return isValidFit(value);
    default:
      return false;
  }
};

export const normalizeAnnotationValue = (value: string, type: AnnotationType): string => {
  switch (type) {
    case 'SIZE':
      return normalizeSize(value);
    case 'MATERIAL_COMPOSITION':
    case 'FIT':
      return value.trim();
    default:
      return value;
  }
};

export const parseAnnotation = (value: string, type: AnnotationType): unknown => {
  switch (type) {
    case 'SIZE':
      return parseSizeTag(value);
    case 'MATERIAL_COMPOSITION':
      return parseMaterialComposition(value);
    case 'FIT':
      return parseFit(value);
    default:
      return null;
  }
};

export const getValidationError = (value: string, type: AnnotationType): string | null => {
  if (!validateAnnotation(value, type)) {
    switch (type) {
      case 'SIZE':
        return 'Invalid size format. Use format like "US: M", "EU: 42"';
      case 'MATERIAL_COMPOSITION':
        return 'Material composition must be at least 3 characters';
      case 'FIT':
        return 'Fit information must be at least 3 characters';
      default:
        return 'Invalid annotation format';
    }
  }
  return null;
};

export const getPlaceholder = (type: AnnotationType): string => {
  switch (type) {
    case 'SIZE':
      return 'e.g. US: M, EU: 42';
    case 'MATERIAL_COMPOSITION':
      return 'e.g. Cotton, Wool blend, Polyester mix';
    case 'FIT':
      return 'e.g. Regular, Slim, Oversized';
    default:
      return 'Enter annotation';
  }
};

export const getDescription = (type: AnnotationType): string => {
  switch (type) {
    case 'SIZE':
      return "Add alternative sizes that can be seen in the article's label.";
    case 'MATERIAL_COMPOSITION':
      return "Add material composition information visible on the article's label.";
    case 'FIT':
      return 'Add fit information that describes how the article should fit.';
    default:
      return 'Add annotation information.';
  }
};

function isValidSizeTag(input: string): boolean {
  return SIZE_TAG_RE.test(input.trim());
}

function parseSizeTag(input: string): { system: string; value: string } | null {
  const m = input.trim().match(SIZE_TAG_RE);
  return m ? { system: m.groups?.system || '', value: m.groups?.value || '' } : null;
}

function isValidMaterialComposition(input: string): boolean {
  const trimmed = input.trim();
  return trimmed.length >= 3;
}

function parseMaterialComposition(input: string): {
  materials: Array<{ percentage: number; material: string }>;
} {
  const trimmed = input.trim();
  const parts = trimmed.split(',').map((part) => part.trim());

  const materials = parts
    .map((part) => {
      const percentageMatch = part.match(/^(\d{1,3})%\s+(.+)$/);
      if (percentageMatch) {
        return {
          percentage: parseInt(percentageMatch[1], 10),
          material: percentageMatch[2].trim(),
        };
      }
      return null;
    })
    .filter(Boolean);

  return { materials: materials as Array<{ percentage: number; material: string }> };
}

function isValidFit(input: string): boolean {
  const trimmed = input.trim();
  return trimmed.length >= 3;
}

function parseFit(input: string): { fit: string } {
  return { fit: input.trim().toUpperCase() };
}

function normalizeSize(input: string): string {
  return input.trim().toUpperCase();
}

export const parse = (input: string | string[], type: AnnotationType): string | object | null => {
  switch (type) {
    case 'SIZE':
      if (typeof input === 'object') {
        return null;
      }
      return parseSizeTag(input);
    case 'MATERIAL_COMPOSITION':
      if (typeof input === 'string') {
        return null;
      }
      return input;
    case 'FIT':
      if (typeof input === 'object') {
        return null;
      }
      return input;
  }
};
