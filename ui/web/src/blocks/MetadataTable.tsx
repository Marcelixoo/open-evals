import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableRow } from '@/components/ui/table';

function label(input: string): string {
  const withSpaces = input.replace(/_/g, ' ');
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

export function MetadataTable({
  json,
  caption,
  withSortedKeys = true,
}: {
  json: string;
  caption: string;
  withSortedKeys?: boolean;
}) {
  const input = JSON.parse(json) as Record<string, string | object>;
  if (!input) return <p>Nothing to display</p>;

  const sorted = withSortedKeys
    ? Object.entries(input).sort(([a], [b]) => a.localeCompare(b))
    : Object.entries(input);

  return (
    <Table className="w-full">
      <TableCaption className="text-left">{caption}</TableCaption>
      <TableBody>
        {sorted.map(([key, value], index) => (
          <TableRow key={`${key}-${index}`} className="even:bg-muted m-0 p-0">
            <TableCell className="font-medium max-w-[50%]">{label(key)}</TableCell>
            <TableCell className="text-left [&[align=center]]:text-center [&[align=right]]:text-right whitespace-normal break-words">
              {(typeof value === 'string' || typeof value === 'number' ? (
                value
              ) : (
                <ComplexCell field={key} value={value} />
              )) || 'Not specified'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ComplexCell({ field, value }: { field: string; value: unknown }) {
  if (field.toLowerCase() == 'blur') {
    const formatted = String(
      value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        Object.values(value).every((value) => Array.isArray(value) && value.length === 0)
    );
    return <span>{formatted === 'true' ? 'Yes' : 'No'}</span>;
  }

  const normalized = unknownToListOfStrings(value);
  if (normalized.length === 0) {
    return <span>Not specified</span>;
  }

  return (
    <ul className="flex flex-wrap gap-1">
      {normalized.map((value, index) => (
        <li key={`${field}-${index}`}>
          <Badge variant="secondary" className="bg-accent text-foreground font-semibold text-xs">
            {value}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function unknownToListOfStrings(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.map((item) => String(item));
  }

  if (typeof input === 'object' && input !== null) {
    return Object.entries(input).map(([key, value]) => `${key}: ${value}`);
  }

  return [];
}
