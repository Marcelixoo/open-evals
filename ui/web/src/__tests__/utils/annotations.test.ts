import { describe, it, expect } from 'vitest';

import { validateAnnotation, parse } from '@/utils/validations';

describe('validateAnnotation', () => {
  it.each([
    'INT: M',
    'EUR: 154',
    'EUR: M',
    'D: L',
    'US: 10.5',
    'EU: 38-40',
    'JP: M-L',
    'UK: XL+',
    'X: 1', // 1-letter system
    'ABCD: XXL', // 4-letter system (max)
  ])('accepts valid tag "%s"', (input) => {
    expect(validateAnnotation(input, 'SIZE')).toBe(true);
  });

  it.each([
    '', // empty
    ' ', // whitespace
    'INT  :  M', // extra spaces before colon
    'INT: ', // empty value
    'INT :', // empty value, space before colon
    'ABCDE: M', // >4 letters in system
    'U1: M', // digits in system not allowed
    'US-CA: M', // dash in system not allowed
    'US:: M', // double colon
    'US M', // no colon
  ])('rejects invalid tag "%s"', (input) => {
    expect(validateAnnotation(input, 'SIZE')).toBe(false);
  });

  it('allows no space after colon', () => {
    expect(validateAnnotation('INT:M', 'SIZE')).toBe(true);
  });
});

describe('parse', () => {
  it('parses system and value for a typical tag', () => {
    expect(parse('INT: M', 'SIZE')).toEqual({ system: 'INT', value: 'M' });
  });

  it('parses numbers including decimals and ranges', () => {
    expect(parse('US: 10.5', 'SIZE')).toEqual({ system: 'US', value: '10.5' });
    expect(parse('EU: 38-40', 'SIZE')).toEqual({ system: 'EU', value: '38-40' });
  });

  it('parses plus/minus tokens in value', () => {
    expect(parse('UK: XL+', 'SIZE')).toEqual({ system: 'UK', value: 'XL+' });
    expect(parse('UK: XS-', 'SIZE')).toEqual({ system: 'UK', value: 'XS-' });
  });

  it('handles no space after colon', () => {
    expect(parse('EUR:154', 'SIZE')).toEqual({ system: 'EUR', value: '154' });
  });

  it.each(['', 'uk: M', 'ABCDE: M', 'INT : M', 'INT: '])(
    'returns null for invalid input "%s"',
    (input) => {
      expect(parse(input, 'SIZE')).toBeNull();
    }
  );
});
