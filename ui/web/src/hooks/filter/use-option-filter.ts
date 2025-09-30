import { useState } from 'react';

type UseOptionFilterResult<T> = {
  selected: T[];
  onSelected: (option: T) => void;
};

export function useOptionFilter<T>(
  options: T[],
  getKey: (item: T) => string | number,
  initialSelected?: T[]
): UseOptionFilterResult<T> {
  const [selected, setSelected] = useState<T[]>(initialSelected || []);

  const onSelected = (option: T) => {
    const selectedOptionKey = getKey(option);
    const optionExists = options.some((o) => getKey(o) === selectedOptionKey);
    if (!optionExists) return;

    setSelected((prev) => {
      const optionAlreadySelected = prev.some((item) => getKey(item) === selectedOptionKey);

      if (optionAlreadySelected) {
        return prev.filter((item) => getKey(item) !== selectedOptionKey);
      } else {
        return [...prev, option];
      }
    });
  };

  return { selected, onSelected };
}
