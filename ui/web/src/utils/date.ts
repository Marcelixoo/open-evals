export const toDisplayStringFull = (date = new Date()): string => {
  return (
    date
      .toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      // yields e.g. "18 Jun 2025, 15:33"
      .replace(',', ' at')
  );
};

export const toDisplayStringShort = (date = new Date()): string => {
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
