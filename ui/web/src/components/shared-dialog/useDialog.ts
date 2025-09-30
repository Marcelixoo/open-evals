import { createContext, useContext } from 'react';

type DialogContextType = {
  close: () => void;
  open: () => void;
  isOpen: boolean;
};

export const DialogContext = createContext<DialogContextType | null>(null);

export const useDialog = () => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a Dialog');
  }
  return context;
};
