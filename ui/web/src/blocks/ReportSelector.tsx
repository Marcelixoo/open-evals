import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Report } from '@/types/models';

/**
 * Example usage:
 * const result = extractFormattedDate("20250717-130443-poc-care-label");
 * console.log(result); // "17.07.2025"
 *
 * @param input
 * @returns string - Formatted date in "DD.MM.YYYY" format or an empty string if the input does not match the expected format.
 */
function extractFormattedDate(input: string) {
  const regex = /^(?:\((\w+)\)\s*)?(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/;
  const match = input.match(regex);
  if (!match) return '';

  const [, feature, year, month, day] = match;

  if (feature === 'mat') {
    return (
      <>
        <span className="">{`${day}.${month}.${year}`}</span>
        <span className="w-[4ch] text-right">(MCOM)</span>
      </>
    );
  }
  return (
    <>
      <span className="">{`${day}.${month}.${year}`}</span>
      <span className="w-[4ch] text-right">{`(${feature?.toUpperCase() || 'SIZE'})`}</span>
    </>
  );
}

export function ReportSelector({
  reports,
  selected,
  onSelect,
}: {
  reports: Report[];
  selected?: Report | null;
  onSelect?: (report: Report) => void;
}) {
  if (!reports || reports.length === 0) {
    return null;
  }

  reports.sort((a, b) => b.id - a.id);

  return (
    <Select
      value={selected ? selected.id.toString() : ''}
      onValueChange={(value) => {
        const selectedReport = reports.find((report) => report.id.toString() === value);
        if (selectedReport && onSelect) {
          onSelect(selectedReport);
        }
      }}
    >
      <SelectTrigger className="max-w-[30vw] w-full">
        <SelectValue placeholder="Select a report" />
      </SelectTrigger>
      <SelectContent className="w-full">
        <SelectGroup>
          <SelectLabel>Reports</SelectLabel>
          {reports.map((report) => (
            <SelectItem key={report.id} value={report.id.toString()} className="flex w-full">
              <span className="w-[7ch] text-left text-nowrap">
                Run <span className="text-right">#{report.id}</span>
              </span>
              <span className="text-xs text-muted-foreground flex gap-1 w-full justify-end pr-4">
                {extractFormattedDate(report.filename)}
              </span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
