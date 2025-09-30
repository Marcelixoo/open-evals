import { useEffect, useState } from 'react';
import { FormattedOutput } from './FormattedOutput';

type JsonViewerProps = {
  jsonString: string;
};

export const JsonViewer = ({ jsonString }: JsonViewerProps) => {
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const parsed = JSON.parse(jsonString);
      setData(parsed);
      setError(null);
    } catch (e) {
      setError(`Invalid JSON: ${(e as Error).message}`);
      setData(null);
    }
  }, [jsonString]);

  if (error) {
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  return (
    <FormattedOutput>
      <code>{JSON.stringify(data, null, 2)}</code>
    </FormattedOutput>
  );
};
