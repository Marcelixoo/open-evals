import type { ReactNode } from 'react';

import momoxIcon from '@/assets/momox-icon.png';

export const ReviewHeader = ({ children }: { children: ReactNode }) => (
  <header className="bg-background backdrop-blur-sm border-b border-accent flex items-center justify-between py-4 px-4 sm:px-6 lg:px-8 sticky top-0 z-12">
    <div className="text-black dark:text-white">
      <span className="flex items-center gap-2 text-lg font-semibold">
        <img
          src={momoxIcon}
          alt="momox AI Studio logo"
          className="h-8 w-8 border-border border-1 rounded-full"
        />
        <MomoxAiStudioLogo />
      </span>
    </div>
    <div className="flex orientation-vertical items-center gap-4 text-muted-text">{children}</div>
  </header>
);

const MomoxAiStudioLogo = () => {
  return (
    <div className="font-sans flex gap-2 items-baseline" aria-label="momox AI Studio">
      <p className="text-md antialiased font-bold leading-3.5">momox</p>
      <p className="text-md antialiased text-muted-foreground">AI Studio</p>
    </div>
  );
};
