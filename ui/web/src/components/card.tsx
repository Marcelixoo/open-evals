import { type ReactNode, useState } from 'react';

import { ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
  CollapsibleSection,
  CollapsibleSectionContent,
  CollapsibleSectionTrigger,
} from '@/blocks/CollapsibleSection';

interface CardProps {
  title: string;
  children: React.ReactNode;
  isCollapsible?: boolean;
  opened?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  title,
  children,
  isCollapsible = false,
  opened = true,
  size = 'md',
}) => {
  const [isOpen, setIsOpen] = useState(opened);

  return (
    <CollapsibleSection startOpen={opened}>
      <ComposableCard>
        <ComposableCardHeader>
          <h3 className={`font-semibold text-${size} text-foreground`}>{title}</h3>
          {isCollapsible && (
            <CollapsibleSectionTrigger>
              <Button
                variant="ghost"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
              >
                <ChevronDown
                  className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-0' : 'rotate-180'}`}
                />
              </Button>
            </CollapsibleSectionTrigger>
          )}
        </ComposableCardHeader>
        <ComposableCardBody>
          {isCollapsible ? (
            <CollapsibleSectionContent>{children}</CollapsibleSectionContent>
          ) : (
            children
          )}
        </ComposableCardBody>
      </ComposableCard>
    </CollapsibleSection>
  );
};

export const ComposableCard = ({ children }: { children: ReactNode }) => {
  return (
    <div className="bg-background rounded-lg shadow-sm border-b border-border">{children}</div>
  );
};

export const ComposableCardHeader = ({ children }: { children: ReactNode }) => {
  return (
    <header className="px-4 py-3 border-b border-border flex justify-between items-center relative">
      {children}
    </header>
  );
};

export const ComposableCardBody = ({ children }: { children: ReactNode }) => {
  return <div className="p-4">{children}</div>;
};
