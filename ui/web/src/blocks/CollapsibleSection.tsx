import * as React from 'react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const CollapsibleSectionContext = React.createContext<{
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
} | null>(null);

export function CollapsibleSection({
  children,
  startOpen = false,
}: {
  children: React.ReactNode;
  startOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = React.useState(startOpen || false);

  return (
    <CollapsibleSectionContext.Provider value={{ isOpen, setIsOpen }}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="flex w-full flex-col gap-2">
        {children}
      </Collapsible>
    </CollapsibleSectionContext.Provider>
  );
}

export function CollapsibleSectionTrigger({ children }: { children: React.ReactNode }) {
  const context = React.useContext(CollapsibleSectionContext);
  if (!context) throw new Error('CollapsibleSectionTrigger must be used within CollapsibleSection');

  return (
    <div className="flex items-center justify-between gap-4">
      <CollapsibleTrigger asChild>{children}</CollapsibleTrigger>
    </div>
  );
}

export function CollapsibleSectionContent({ children }: { children: React.ReactNode }) {
  return <CollapsibleContent className="flex flex-col gap-2">{children}</CollapsibleContent>;
}
