import { useEffect, useState } from 'react';
import type { Tag } from '../types/models';
import { getAllTags } from '../api/endpoints/getAllTags';
import { getTagsByArticle } from '../api/endpoints/getTagsByArticle';
import { assignTagToArticle } from '../api/endpoints/assignTagToArticle';
import { addNewTag } from '../api/endpoints/addNewTag';

type UseTagsResult = {
  // All available tags in the system
  all: Tag[];

  // Tags currently assigned to the article
  selected: Tag[];

  // Called when a tag is selected or deselected by the user
  onTagSelected: (tag: Tag, selected: boolean) => Promise<void>;

  // Called when a new tag is created by the user
  onNewTagAdded: (tagName: string) => Promise<void>;

  // Whether initial data is still being loaded
  loading: boolean;
};

export function useTags(articleId?: number): UseTagsResult {
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [articleTags, setArticleTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!articleId) {
      return;
    }

    async function loadTags(articleId: number) {
      setLoading(true);
      try {
        const [all, assigned] = await Promise.all([getAllTags(), getTagsByArticle(articleId)]);

        setAllTags(all.tags);
        setArticleTags(assigned.tags);
      } catch (err) {
        console.error('Error loading tags:', err);
      } finally {
        setLoading(false);
      }
    }

    loadTags(articleId);
  }, [articleId]);

  const onTagSelected = async (tag: Tag, selected: boolean) => {
    if (!articleId) {
      return;
    }

    try {
      const response = await assignTagToArticle(articleId, tag.id, selected);
      if (selected) {
        setArticleTags((prev) => [...prev, tag]);
      } else {
        setArticleTags((prev) => prev.filter((t) => t.id !== response.tagId));
      }
    } catch (err) {
      console.error('Error assigning tag to article:', err);
    }
  };

  const onNewTagAdded = async (tagName: string) => {
    if (!articleId) {
      return;
    }

    try {
      const newTag = (await addNewTag(tagName)).tag;
      await assignTagToArticle(articleId, newTag.id, true);

      setAllTags((prev) => [...prev, newTag]);
      setArticleTags((prev) => [...prev, newTag]);
    } catch (err) {
      console.error('Error adding new tag:', err);
    }
  };

  return {
    all: allTags || [],
    selected: articleTags || [],
    onTagSelected: onTagSelected,
    onNewTagAdded: onNewTagAdded,
    loading,
  };
}
