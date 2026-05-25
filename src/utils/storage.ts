// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

import type { SavedGroup, SessionStats, Settings } from "./types";
import { DEFAULT_SETTINGS, MAX_SAVED_GROUPS } from "./types";

/**
 * Persistence layer via chrome.storage.
 * Service workers die anytime — all state lives here, never in memory.
 */

// --- Settings ---

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get("settings");
  return { ...DEFAULT_SETTINGS, ...(result.settings || {}) };
}

export async function updateSettings(partial: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated: Settings = { ...current };

  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    if (key in partial) {
      (updated as unknown as Record<string, unknown>)[key] = (
        partial as unknown as Record<string, unknown>
      )[key];
    }
  }

  await chrome.storage.local.set({ settings: updated });
  return updated;
}

// --- Saved Groups ---

export async function getSavedGroups(): Promise<SavedGroup[]> {
  const result = await chrome.storage.local.get("groups");
  return result.groups || [];
}

export async function addSavedGroup(group: SavedGroup): Promise<SavedGroup[]> {
  const groups = await getSavedGroups();
  return addSavedGroupsToList(groups, [group]);
}

export async function addSavedGroupsBatch(newGroups: SavedGroup[]): Promise<SavedGroup[]> {
  if (newGroups.length === 0) return getSavedGroups();
  const groups = await getSavedGroups();
  return addSavedGroupsToList(groups, newGroups);
}

async function addSavedGroupsToList(
  groups: SavedGroup[],
  newGroups: SavedGroup[],
): Promise<SavedGroup[]> {
  groups.push(...newGroups);

  const settings = await getSettings();
  const limit = settings.maxSavedGroups > 0 ? settings.maxSavedGroups : MAX_SAVED_GROUPS;
  if (groups.length > limit) {
    groups.splice(0, groups.length - limit);
  }

  await chrome.storage.local.set({ groups });
  return groups;
}

export async function removeSavedGroup(groupId: string): Promise<SavedGroup[]> {
  const groups = await getSavedGroups();
  const filtered = groups.filter((g) => g.id !== groupId);
  await chrome.storage.local.set({ groups: filtered });
  return filtered;
}

export async function updateSavedGroup(
  groupId: string,
  partial: Partial<Pick<SavedGroup, "title" | "color">>,
): Promise<SavedGroup[]> {
  const groups = await getSavedGroups();
  const target = groups.find((g) => g.id === groupId);

  if (target) {
    if (partial.title !== undefined) target.title = partial.title;
    if (partial.color !== undefined) target.color = partial.color;
    target.updatedAt = Date.now();
    await chrome.storage.local.set({ groups });
  }

  return groups;
}

export async function setSavedGroups(groups: SavedGroup[]): Promise<void> {
  await chrome.storage.local.set({ groups });
}

// --- Session Stats ---

export async function getSessionStats(): Promise<SessionStats> {
  const result = await chrome.storage.session.get("stats");
  return result.stats || { groupsSaved: 0, groupsRestored: 0, since: Date.now() };
}

export async function incrementSavedCount(): Promise<SessionStats> {
  const stats = await getSessionStats();
  stats.groupsSaved += 1;
  await chrome.storage.session.set({ stats });
  return stats;
}

export async function incrementRestoredCount(): Promise<SessionStats> {
  const stats = await getSessionStats();
  stats.groupsRestored += 1;
  await chrome.storage.session.set({ stats });
  return stats;
}
