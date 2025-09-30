import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

interface ExpandableSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export function ExpandableSearchInput({
  value,
  onChange,
  placeholder = "Search by size assigned by human (e.g. 'M')",
  onClear,
}: ExpandableSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        if (onClear) onClear();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClear]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setIsOpen(true)}
      className="text-muted-foreground"
    >
      <Search className="w-4 h-4" />
      {isOpen &&
        createPortal(
          <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4">
            <div className="relative shadow-lg rounded-lg border border-border bg-background">
              <Input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-4 py-6 text-sm"
                onBlur={() => {
                  setIsOpen(false);
                }}
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-1 top-2"
                onClick={() => {
                  setIsOpen(false);
                  if (onClear) onClear();
                }}
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
          </div>,
          document.body
        )}
    </Button>
  );
}
