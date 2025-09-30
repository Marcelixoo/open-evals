import React, { useEffect, useState } from 'react';

import { ChartArea, RefreshCwIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

import { type Report } from '@/types/models';

import { StatsChart } from '@/blocks/StatsChart';

import {
  getTagFrequencyByReport,
  type TagFrequency,
} from '@/api/endpoints/getTagFrequencyByReport';
import { toDisplayStringFull } from '@/utils/date';

export type ReportStatsResult = {
  results: TagFrequency[] | null;
  loading: boolean;
  error: Error | null;
  refresh: () => void;
  lastUpdatedAt: Date | null;
};

function useReportStats(reportId?: number): ReportStatsResult {
  const [stats, setStats] = useState<TagFrequency[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const fetch = async (reportId?: number) => {
    try {
      if (!reportId) return;
      setLoading(true);
      const response = await getTagFrequencyByReport(reportId);
      setStats(response.tags);
      setLastUpdatedAt(new Date());
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err : new Error('Unkown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!reportId) return;
    fetch(reportId);
  }, [reportId]);

  return {
    results: stats,
    loading,
    error,
    refresh: () => fetch(reportId),
    lastUpdatedAt,
  };
}

interface ActionBarProps {
  report: Report | null;
  showPendingOnly: {
    toggle: () => void;
    checked: boolean;
  };
  onRefetchArticles: () => void;
  lastUpdatedAt: Date | null;
  children?: React.ReactNode;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  showPendingOnly,
  report,
  onRefetchArticles,
  lastUpdatedAt,
  children,
}) => {
  const stats = useReportStats(report?.id);

  return (
    <div className="sticky top-16 z-10 bg-background shadow-xl">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <ul className="flex items-center justify-start w-full gap-3">
            <li className="flex">
              <StatsChart stats={stats} report={report}>
                {({ open }) => (
                  <Button onClick={open} variant="default" size="lg">
                    <ChartArea className="w-5 h-5" />
                    <span>Stats</span>
                  </Button>
                )}
              </StatsChart>
            </li>
            <li className="flex items-center gap-4">
              <Button onClick={onRefetchArticles} variant="secondary" size="lg">
                <RefreshCwIcon className="w-5 h-5" />
                <span>Refresh</span>
              </Button>
            </li>
            {children}
          </ul>
          <div className="flex items-center gap-4">
            {lastUpdatedAt && (
              <div>
                <span className="text-muted-foreground text-xs text-nowrap mr-4">
                  Last updated on {toDisplayStringFull(lastUpdatedAt)}
                </span>
                <span className="text-muted-foreground text-xs text-nowrap">|</span>
              </div>
            )}
            <Label htmlFor="show-pending-only" className="text-nowrap">
              Show pending only
            </Label>
            <Switch
              id="show-pending-only"
              checked={showPendingOnly.checked}
              onCheckedChange={showPendingOnly.toggle}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
