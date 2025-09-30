import { useState, useEffect } from 'react';
import type { Report } from '@/types/models';
import { getAllReports } from '@/api/endpoints/getAllReports';

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const response = await getAllReports();
        if (!response) throw new Error(`Could not load reports`);
        setReports(response.reports);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return { reports, error, isLoading };
}
