import { useState, useEffect, useRef } from 'react';

import { type Report } from '@/types/models';

export function useReportSelection(
  reports: Report[],
  initialReportId: string | null
): {
  report: Report | null;
  onSelect: (report: Report) => void;
} {
  const [report, setReport] = useState<Report | null>(null);

  const hasInitializedIndex = useRef(false);

  useEffect(() => {
    if (!reports.length) return;

    if (hasInitializedIndex.current) {
      return;
    }

    hasInitializedIndex.current = true;

    const report = reports.find((report) => report.filename === initialReportId) || reports[0];
    setReport(report);
  }, [initialReportId, reports]);

  return { report, onSelect: setReport };
}
