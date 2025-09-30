import { LogOutIcon, Settings2 } from 'lucide-react';

import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

import { type Report } from '@/types/models';

import { ReportSelector } from '@/blocks/ReportSelector';

type ControlsMenuProps = {
  reports: Report[];
  selectedReport: Report | null;
  onReportSelection: (report: Report) => void;
  onResetUsername: () => void;
};

export function ControlsMenu({
  reports,
  selectedReport,
  onReportSelection,
  onResetUsername,
}: ControlsMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon" variant="outline" onClick={() => {}} aria-label="Personal controls">
          <Settings2 />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="max-w-80 p-0"
        align="start"
        sideOffset={8}
        avoidCollisions={true}
        collisionPadding={24}
      >
        <ul className="flex flex-col">
          <li key="report-selection" className="md:hidden">
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-medium text-foreground">Report</span>
              <ReportSelector
                reports={reports}
                selected={selectedReport}
                onSelect={onReportSelection}
              />
            </div>
            <Separator />
          </li>
          <li key="theme-selection">
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-medium text-foreground">Theme</span>
              <ThemeToggle />
            </div>
            <Separator />
          </li>
          <li key="log-out">
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-medium text-foreground">Log out</span>
              <Button
                size="icon"
                variant="outline"
                onClick={onResetUsername}
                aria-label="Reset username"
              >
                <LogOutIcon />
              </Button>
            </div>
          </li>
        </ul>
      </PopoverContent>
    </Popover>
  );
}
