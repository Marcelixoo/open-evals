import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useUsername } from '@/context/username';

export function UsernameDialog() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [input, setInput] = useState<string>('');
  const { username, setUsername } = useUsername();

  const isValid = (name: string) => name?.trim().length >= 3;

  useEffect(() => {
    if (!isValid(username)) {
      setDialogOpen(true);
    }
  }, [username]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValid(input)) return;
    setUsername(input.trim());
    setDialogOpen(false);
  };

  return (
    <Dialog open={dialogOpen}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Enter your name to continue</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 mt-2">
          <Input
            placeholder="Your name"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
          />
          <Button type="submit" disabled={!isValid(input)}>
            Continue
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
