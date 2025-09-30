import { useState, Fragment } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  Transition,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  Textarea,
} from '@headlessui/react';

import { Button } from '@/components/ui/button';

import { type Article, type Comment } from '@/types/models';

import { CommentItem } from '@/blocks/Comment';

import { addNewComment } from '@/api/endpoints/addNewComment';

import { useUsername } from '@/context/username';

import { toDisplayStringFull } from '@/utils/date';

type CommentsSectionProps = {
  currentItem: Article;
  baseButtonStyles?: string; // Optional styles for the button
  comments: Comment[];
  onCommentAdded: () => void | Promise<void>;
  closeModal: () => void;
  isOpen: boolean;
};

export const CommentsSection = ({
  currentItem,
  comments,
  onCommentAdded,
  closeModal,
  isOpen,
}: CommentsSectionProps) => {
  const [newComment, setNewComment] = useState<string>('');

  const { username } = useUsername();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newComment || !newComment.trim()) return;

    await addNewComment(currentItem, username || 'Anonymous', newComment.trim());

    onCommentAdded();

    setNewComment('');
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={closeModal}>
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
              <DialogPanel className="w-full px-4 py-6 max-w-xl transform overflow-hidden rounded-t-lg sm:rounded-lg bg-background text-left align-middle shadow-xl transition-all flex flex-col max-h-[85vh]">
                <header className="flex items-center justify-between pb-4 border-b border-border relative">
                  <DialogTitle
                    as="h3"
                    className="text-lg leading-none font-semibold text-foreground text-left"
                  >
                    Comments
                  </DialogTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Close"
                    onClick={closeModal}
                    className="absolute right-0"
                  >
                    <X size={48} />
                  </Button>
                </header>

                <div className="flex-1 overflow-y-auto px-2 pb-4">
                  {comments.length > 0 ? (
                    comments.map((comment) => (
                      <CommentItem
                        key={comment.id}
                        username={comment.username}
                        text={comment.commentText}
                        createdAt={toDisplayStringFull(comment.createdAt)}
                      />
                    ))
                  ) : (
                    <p className="text-muted-foreground pt-8 pb-4">No comments yet.</p>
                  )}
                </div>

                <footer className="shrink-0 bg-background">
                  <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3">
                    <Textarea
                      className="border border-border w-full p-4 rounded-xl text-base"
                      value={newComment || ''}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                    />
                    <Button
                      type="submit"
                      variant="default"
                      className="w-full"
                      disabled={!newComment.trim()}
                    >
                      Save
                    </Button>
                  </form>
                </footer>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
