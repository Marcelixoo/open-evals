'use client';

import React, { type ReactNode, Fragment, useState } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';

import { DialogContext, useDialog } from '@/components/shared-dialog/useDialog';

type DialogProps = {
  children: React.ReactNode;
};

export const Root = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  return (
    <DialogContext.Provider value={{ open, close, isOpen }}>{children}</DialogContext.Provider>
  );
};

export const Content = ({ children }: DialogProps) => {
  const { isOpen, close, open } = useDialog();

  return (
    <>
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={close}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/80" />
          </TransitionChild>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-end sm:items-center justify-center text-center">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-full sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-full sm:translate-y-0 sm:scale-95"
              >
                <DialogPanel className="w-full p-4 max-w-xl transform overflow-hidden rounded-t-lg sm:rounded-lg bg-background text-left align-middle shadow-xl transition-all flex flex-col max-h-[85vh]">
                  <DialogContext.Provider value={{ close, open, isOpen }}>
                    {children}
                  </DialogContext.Provider>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
};

export const Header = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <header className="flex items-center justify-start py-4 border-b border-border relative">
    <DialogTitle as="h3" className="text-lg leading-none font-semibold text-foreground">
      {title}
    </DialogTitle>
    {children}
  </header>
);

export const Body = ({ children }: { children: React.ReactNode }) => (
  <div className="flex-1 overflow-y-auto px-2">{children}</div>
);

export const Footer = ({ children }: { children: React.ReactNode }) => (
  <footer className="px-2">{children}</footer>
);

type TriggerProps = {
  children: (props: { open: () => void }) => ReactNode;
};

export const Trigger = ({ children }: TriggerProps) => {
  const { open } = useDialog();
  return <>{children({ open })}</>;
};

type CloserProps = {
  children: (props: { close: () => void }) => ReactNode;
};

export const Closer = ({ children }: CloserProps) => {
  const { close } = useDialog();
  return <>{children({ close })}</>;
};
