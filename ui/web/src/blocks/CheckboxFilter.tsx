import React from 'react';
import { Label } from '@/components/ui/label';

import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

interface CheckboxFilterProps<T> {
  filterTitle: string;
  filterOptions: T[];
  renderLabel: (optionObject: T) => string;
  selectedOptions: T[];
  onOptionSelected: (option: T) => void;
  children?: React.ReactNode;
}

export function CheckboxFilter<T>({
  filterTitle,
  filterOptions,
  renderLabel,
  selectedOptions,
  onOptionSelected,
  children,
}: CheckboxFilterProps<T>) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start">
        <h4 className="leading-none font-medium mb-2">{filterTitle}</h4>
        <Separator />
        <div className="grid gap-4 mt-2">
          {filterOptions.map((option) => (
            <li key={renderLabel(option)} className="flex items-center gap-3">
              <Checkbox
                key={renderLabel(option)}
                checked={selectedOptions.some(
                  (selected) => renderLabel(selected) === renderLabel(option)
                )}
                onCheckedChange={() => onOptionSelected(option)}
              >
                {renderLabel(option)}
              </Checkbox>
              <Label htmlFor={`filter-${renderLabel(option)}`}>{renderLabel(option)}</Label>
            </li>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
