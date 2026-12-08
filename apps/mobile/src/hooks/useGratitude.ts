import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type NewEntry, type Entry } from '~/types';
import { resyncReminder } from '~/lib/reminders';
import { useSettingsStore } from '~/lib/settings';
import {
  getEntriesForDay,
  getOtherVersionGroups,
  getEntriesWithOtherVersions,
  getEntryCount,
  getEntryDatesForMonth,
  searchEntries,
  getAllTags,
  upsertEntry,
  createEntryWithAchievement,
  getAllEntriesGroupByDate,
  updateTag,
  deleteTag,
  createTag,
  getEntryById,
  getAllCustomPrompts,
  createCustomPrompt,
  updateCustomPrompt,
  deleteCustomPrompt,
} from '~/db/queries';
import { deleteEntry } from '~/lib/entryDeletion';

export const QUERY_KEYS = {
  entries: 'entries',
  tags: 'tags',
  prompts: 'prompts',
} as const;

// ============================================================================
// Queries
// ============================================================================

/**
 * Hook for entries grouped by date
 */
export function useEntriesGroupByDate() {
  return useQuery<Map<number, Entry[]>>({
    queryKey: [QUERY_KEYS.entries, 'timeline'],
    queryFn: getAllEntriesGroupByDate,
  });
}

/**
 * Hook for entries on a specific date
 */
export function useEntriesForDay(dateMs: number) {
  return useQuery({
    queryKey: [QUERY_KEYS.entries, 'byDate', dateMs],
    queryFn: () => getEntriesForDay(dateMs),
  });
}

/**
 * Hook for entries that sync kept two versions of, grouped with their original
 */
export function useOtherVersionGroups() {
  return useQuery({
    queryKey: [QUERY_KEYS.entries, 'otherVersions'],
    queryFn: getOtherVersionGroups,
  });
}

/**
 * Hook for the IDs of entries with another version of their title or text.
 * Lives under the entries key so edits, deletes and applied syncs refresh it.
 */
export function useEntriesWithOtherVersions() {
  return useQuery<string[]>({
    queryKey: [QUERY_KEYS.entries, 'withOtherVersions'],
    queryFn: getEntriesWithOtherVersions,
  });
}

/**
 * Hook for entry dates in a specific month (for calendar dot markers)
 */
export function useEntryDatesForMonth(year: number, month: number, enabled = true) {
  return useQuery<string[]>({
    queryKey: [QUERY_KEYS.entries, 'datesByMonth', year, month],
    queryFn: () => getEntryDatesForMonth(year, month),
    enabled,
  });
}

/**
 * Hook for the total entry count
 */
export function useEntryCount(enabled = true) {
  return useQuery<number>({
    queryKey: [QUERY_KEYS.entries, 'count'],
    queryFn: getEntryCount,
    enabled,
  });
}

/**
 * Hook for a single entry. Resolves `null` when the entry does not exist —
 * React Query v5 treats `undefined` query data as an error and would retry.
 */
export function useEntry(noteId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.entries, 'byEntry', noteId],
    queryFn: async () => (noteId ? ((await getEntryById(noteId)) ?? null) : null),
    enabled: !!noteId,
  });
}

/**
 * Hook for search using LIKE operator with optional tag filtering
 */
export function useSearchEntries(searchTerm: string, selectedTagIds: string[] = []) {
  const trimmed = searchTerm.trim();

  return useQuery({
    queryKey: [QUERY_KEYS.entries, 'search', trimmed, selectedTagIds],
    queryFn: () => searchEntries(trimmed, selectedTagIds),
    enabled: trimmed.length > 0 || selectedTagIds.length > 0,
  });
}

/**
 * Hook for all tags
 */
export function useTags() {
  return useQuery({
    queryKey: [QUERY_KEYS.tags],
    queryFn: getAllTags,
  });
}

/**
 * Hook for all custom prompts.
 */
export function useCustomPrompts() {
  return useQuery({
    queryKey: [QUERY_KEYS.prompts],
    queryFn: getAllCustomPrompts,
  });
}

/**
 * Hook for mapping of all tags (id -> Tag)
 */
export function useTagMapping() {
  const { data: tags = [] } = useTags();

  return React.useMemo(() => {
    const map = new Map<string, (typeof tags)[0]>();
    tags.forEach((tag) => {
      map.set(tag.tag_id, tag);
    });
    return map;
  }, [tags]);
}

// ============================================================================
// Mutations
// ============================================================================

/**
 * Hook to upsert (create or update) an entry
 */
export function useUpsertEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entry: NewEntry) => upsertEntry(entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] });
      // An edit can move an entry onto or off today.
      void resyncReminder();
    },
  });
}

/** Hook used only for user-created entries so passive writes cannot celebrate. */
export function useCreateEntryWithAchievement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entry: NewEntry) => createEntryWithAchievement(entry),
    onSuccess: (achievement) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] });
      // Written today: today's reminder is no longer needed.
      void resyncReminder();
      // Enqueued here rather than at the call site so any future create surface
      // celebrates without having to remember this step.
      if (achievement) {
        useSettingsStore.getState().setPendingAchievement(achievement);
      }
    },
  });
}

/**
 * Hook to delete an entry
 */
export function useDeleteEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: string) => deleteEntry(noteId),
    onSuccess: (_data, noteId) => {
      // Mark the entry as gone rather than removing its query: removing does not
      // notify a mounted entry screen (e.g. one under Other versions after "Keep
      // this one"), so it would keep showing the deleted entry.
      queryClient.setQueryData([QUERY_KEYS.entries, 'byEntry', noteId], null);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] });
      // Deleting today's only entry brings today's reminder back.
      void resyncReminder();
      // Manually deleted sample entries must leave the sample-removal banner list.
      const { sampleEntryIds, setSampleEntryIds } = useSettingsStore.getState();
      if (sampleEntryIds.includes(noteId)) {
        setSampleEntryIds(sampleEntryIds.filter((id) => id !== noteId));
      }
    },
  });
}

/**
 * Hook to update a tag's title
 */
export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tagId, title }: { tagId: string; title: string }) =>
      updateTag(tagId, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tags] });
    },
  });
}

/**
 * Hook to delete a tag
 */
export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tagId: string) => deleteTag(tagId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tags] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.entries] });
    },
  });
}

/**
 * Hook to create a new tag
 */
export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => createTag(title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tags] });
    },
  });
}

/**
 * Hook to create a new custom prompt.
 */
export function useCreateCustomPrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => createCustomPrompt(title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.prompts] });
    },
  });
}

/**
 * Hook to update a custom prompt title.
 */
export function useUpdateCustomPrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ promptId, title }: { promptId: string; title: string }) =>
      updateCustomPrompt(promptId, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.prompts] });
    },
  });
}

/**
 * Hook to delete a custom prompt.
 */
export function useDeleteCustomPrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promptId: string) => deleteCustomPrompt(promptId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.prompts] });
    },
  });
}
