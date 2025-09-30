import { createContext, type ReactNode, useContext } from 'react';

import { useLocalStorage } from '@/hooks/useLocalStorage';

export type UsernameContextValue = {
  username: string;
  setUsername: (name: string) => void;
};

const UsernameContext = createContext<UsernameContextValue | undefined>(undefined);

export const UsernameProvider = ({ children }: { children: ReactNode }) => {
  const [username, setUsername] = useLocalStorage<string>('username', '');

  return (
    <UsernameContext.Provider value={{ username, setUsername }}>
      {children}
    </UsernameContext.Provider>
  );
};

export const useUsername = (): UsernameContextValue => {
  const context = useContext(UsernameContext);
  if (!context) {
    throw new Error('useUsername must be used within a UsernameProvider');
  }
  return context;
};
