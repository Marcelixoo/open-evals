import type { ReactNode } from 'react';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Root, Trigger, Header, Closer, Body, Content } from '@/components/shared-dialog';

type PromptViewProps = {
  prompt?: string;
  children: (args: { open: () => void }) => ReactNode;
};

export const PromptView = ({ prompt, children }: PromptViewProps) => {
  return (
    <Root>
      <Trigger>{({ open }) => children({ open })}</Trigger>

      <Content>
        <Header title="LLM Prompt">
          <Closer>
            {({ close }) => (
              <Button variant="ghost" onClick={close} className="absolute right-0">
                <X />
              </Button>
            )}
          </Closer>
        </Header>

        <Body>
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-muted-foreground text-left">
              This is the prompt sent to Gemini to generate the raw prediction.
            </p>
            <pre className="bg-muted p-4 rounded-md text-sm text-foreground whitespace-pre-wrap font-mono">
              {prompt}
            </pre>
          </div>
        </Body>
      </Content>
    </Root>
  );
};
