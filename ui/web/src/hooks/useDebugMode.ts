import { useEffect, useState } from 'react';

export function useDebugMode() {
  const [debug, setDebug] = useState<boolean>(false);

  useEffect(() => {
    setDebug(false);
  }, []);

  return { debug, toggleDebug: () => setDebug((prev) => !prev) };
}
