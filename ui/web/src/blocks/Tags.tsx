import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { type Tag } from '@/types/models';

export function SelectedTags({ selected }: { selected: Tag[] }) {
  const content = () => {
    if (selected.length === 0) {
      return <p className="text-muted-foreground text-sm">No tags selected</p>;
    }

    return selected.map((tag) => (
      <li key={tag.id}>
        <Badge variant="secondary" className="text-white" style={{ backgroundColor: tag.color }}>
          {tag.name.toUpperCase()}
        </Badge>
      </li>
    ));
  };

  return <ul className="flex flex-wrap gap-1">{content()}</ul>;
}

type TagPros = {
  all: Tag[];
  selected: Tag[];
  onTagSelected: (tag: Tag, selected: boolean) => Promise<void>;
  onNewTagAdded: (tagName: string) => Promise<void>;
  children?: React.ReactNode;
};

export function Tags({ all, selected, onTagSelected, onNewTagAdded, children }: TagPros) {
  const [newTagInput, setNewTagInput] = useState<string>('');

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (newTagInput.trim() === '') {
      return;
    }
    onNewTagAdded(newTagInput);
    setNewTagInput('');
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="max-w-screen max-h-screen"
        align="center"
        sideOffset={8}
        avoidCollisions
        collisionPadding={16}
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">Tag selection</h4>
            <p className="text-muted-foreground text-xs">
              Select tags that you believe apply to the current misprediction.
            </p>
          </div>
          <Separator />
          <div className="grid gap-2 max-h-[180px] overflow-y-auto">
            <AllTags all={all} selected={selected} onTagSelected={onTagSelected} />
          </div>
          <Separator />
          <div className="space-y-2">
            <form onSubmit={onSubmit} className="flex items-center gap-3">
              <Input
                type="text"
                value={newTagInput || ''}
                onChange={(e) => {
                  const newTag = e.target.value;
                  setNewTagInput(newTag);
                }}
                placeholder="Create new tag"
              />
              <Button type="submit" variant="default" disabled={!newTagInput.trim()}>
                Save
              </Button>
            </form>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AllTags({
  all,
  selected,
  onTagSelected,
}: {
  all: Tag[];
  selected: Tag[];
  onTagSelected: (tag: Tag, selected: boolean) => Promise<void>;
}) {
  if (all.length === 0) {
    return <p className="text-muted-foreground text-sm">There are no tags available yet.</p>;
  }
  return (
    <ul className="flex flex-col gap-6">
      {all.map((tag) => (
        <li key={tag.id} className="flex items-center gap-3">
          <Checkbox
            id={`tag-${tag.id}`}
            checked={selected.some((t) => t.id === tag.id)}
            onCheckedChange={(checked) => onTagSelected(tag, checked === true)}
          />
          <Label htmlFor={`tag-${tag.id}`}>"{tag.name}"</Label>
        </li>
      ))}
    </ul>
  );
}
