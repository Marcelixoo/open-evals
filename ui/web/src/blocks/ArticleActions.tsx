import { useState } from 'react';

import { toast } from 'sonner';

import { MessageCircle, Share, TerminalSquare } from 'lucide-react';

import { useArticleComments } from '@/hooks/use-article-comments';
import { Button } from '@/components/ui/button';
import { CommentsSection } from '@/blocks/CommentsSection';
import { PromptView } from '@/blocks/PromptView';

import { getCommentsByArticle } from '@/api/endpoints/getCommentsByArticle';

import type { Article } from '@/types/models';

import { sortComments } from '@/utils/comments';

const onCopy = async () => {
  const url = window.location.href;

  try {
    await navigator.clipboard.writeText(url);

    toast(`Shareable link copied to clipboard!`, {
      duration: 1000,
    });
  } catch (err) {
    console.error('Failed to copy shareable link:', err);
  }
};

interface ArticleActionsProps {
  prompt?: string;
  articleToDisplay: Article;
}

export function ArticleActions({ prompt, articleToDisplay }: ArticleActionsProps) {
  const [isOpenComments, setIsOpenComments] = useState(false);
  const { commentsToDisplay, setCommentsToDisplay } = useArticleComments(articleToDisplay);

  return (
    <>
      <PromptView prompt={prompt}>
        {({ open }) => (
          <ul className="flex gap-2 items-center justify-end">
            <li id="article-comments" className="relative">
              <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white shadow">
                {commentsToDisplay.length}
              </span>
              <Button variant="secondary" size="icon" onClick={() => setIsOpenComments(true)}>
                <MessageCircle />
              </Button>
            </li>
            <li id="article-prompt">
              <Button variant="secondary" size="icon" onClick={open}>
                <TerminalSquare />
              </Button>
            </li>
            <li id="article-share">
              <Button variant="secondary" size="icon" onClick={onCopy}>
                <Share />
              </Button>
            </li>
          </ul>
        )}
      </PromptView>
      <CommentsSection
        key={articleToDisplay.articleId}
        closeModal={() => setIsOpenComments(false)}
        isOpen={isOpenComments}
        onCommentAdded={async () => {
          // I'd consider pulling in React Query or SWR for better data fetching and caching
          // but for now, we can just fetch comments for the current article
          const response = await getCommentsByArticle(articleToDisplay);

          const comments = sortComments(response.comments);
          setCommentsToDisplay(comments);
        }}
        currentItem={articleToDisplay}
        comments={commentsToDisplay}
      />
    </>
  );
}
