import { type ReactNode } from 'react';

import { Paperclip, RefreshCwIcon, X } from 'lucide-react';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell } from 'recharts';

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Button } from '@/components/ui/button';

import { Root, Trigger, Header, Closer, Body, Content, Footer } from '@/components/shared-dialog';
import type { TagFrequency } from '@/api/endpoints/getTagFrequencyByReport';
import type { ReportStatsResult } from './ActionBar';
import type { Report } from '@/types/models';
import { toDisplayStringFull } from '@/utils/date';

type StatsChartProps = {
  stats: ReportStatsResult;
  children: (args: { open: () => void }) => ReactNode;
  report: Report | null;
};

export const StatsChart = ({ stats, report, children }: StatsChartProps) => {
  return (
    <Root>
      <Trigger>{({ open }) => children({ open })}</Trigger>

      <Content>
        <Header title="Statistics">
          <Closer>
            {({ close }) => (
              <Button variant="ghost" onClick={close} className="absolute right-4">
                <X />
              </Button>
            )}
          </Closer>
        </Header>

        <Body>
          <div className="flex flex-col gap-4 py-4 max-h-[100vh] relative">
            <p className="text-sm text-muted-foreground text-left flex gap-2 items-center">
              {report && <span>{report.filename}</span>}
              <Paperclip className="h-4 w-4" />
            </p>
            <Chart stats={stats.results || []} />
          </div>
        </Body>
        <Footer>
          <div className="flex gap-2 items-center justify-between">
            {stats.lastUpdatedAt && (
              <span className="text-muted-foreground text-xs">
                Last updated on {toDisplayStringFull(stats.lastUpdatedAt)}
              </span>
            )}
            <Button variant="ghost" onClick={stats.refresh}>
              <RefreshCwIcon />
              <span>Refresh</span>
            </Button>
          </div>
        </Footer>
      </Content>
    </Root>
  );
};

export function Chart({ stats }: { stats: TagFrequency[] }) {
  function transform(input: TagFrequency[]) {
    return input.reduce(
      (acc, item) => {
        acc[item.id] = item;
        return acc;
      },
      {} as Record<number, TagFrequency>
    );
  }
  const config = {
    ...transform(stats),
  } satisfies ChartConfig;

  return (
    <ChartContainer config={config} className="min-h-[400px] h-auto md:h-full w-full">
      <BarChart
        layout="vertical"
        data={stats}
        margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
      >
        <CartesianGrid horizontal={false} />
        <XAxis type="number" />
        <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="frequency" radius={[0, 4, 4, 0]}>
          {stats.map((entry) => {
            return <Cell key={entry.id} fill={entry.color} />;
          })}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
