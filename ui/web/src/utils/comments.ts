import { type Comment } from '@/types/models';

export function sortComments(comments: Comment[]): Comment[] {
  const copy = [...comments];
  if (!copy || copy.length === 0) {
    return [];
  }

  return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
