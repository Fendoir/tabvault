// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

/**
 * TabVault — Service Worker (MV3).
 *
 * Design:
 * - All state in chrome.storage — service workers are ephemeral.
 * - Saves and restores Chrome tab groups on demand.
 * - Optional auto-save via chrome.alarms.
 * - Duplicate detection before saving (Jaccard similarity on URLs).
 * - Badge shows number of saved groups.
 */

import {
  captureAllGroups,
  captureTabGroup,
  findDuplicates,
  restoreGroup,
  searchGroups,
} from "../utils/groups";
import {
  addSavedGroupsBatch,
  getSavedGroups,
  getSessionStats,
  getSettings,
  incrementRestoredCount,
  incrementSavedCount,
  removeSavedGroup,
  setSavedGroups,
  updateSavedGroup,
  updateSettings,
} from "../utils/storage";
import type { SavedGroup, Settings } from "../utils/types";
import { AUTO_SAVE_ALARM_NAME, BADGE_COLOR, MSG } from "../utils/types";

// --- Listeners (registered synchronously at top level, mandatory for MV3) ---

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    chrome.runtime.openOptionsPage();
  }
  await updateBadge();
});

chrome.runtime.onStartup.addListener(async () => {
  await syncAutoSaveAlarm();
  await updateBadge();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === AUTO_SAVE_ALARM_NAME) {
    await autoSaveAllGroups();
  }
});

// --- Messaging ---

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true;
});

async function handleMessage(message: { type: string; payload?: unknown }) {
  switch (message.type) {
    case MSG.GET_GROUPS:
      return getSavedGroups();

    case MSG.SAVE_GROUP: {
      const { groupId } = message.payload as { groupId: number };
      const [settings, saved] = await Promise.all([getSettings(), captureTabGroup(groupId)]);

      if (settings.duplicateDetection) {
        const existing = await getSavedGroups();
        const dups = findDuplicates(saved, existing);
        if (dups.length > 0) {
          return { duplicate: true, group: saved, matches: dups };
        }
      }

      await addSavedGroupsBatch([saved]);
      await incrementSavedCount();
      await updateBadge();
      return { duplicate: false, group: saved };
    }

    case MSG.SAVE_ALL_GROUPS: {
      const { windowId } = message.payload as { windowId: number };
      const captured = await captureAllGroups(windowId);

      if (captured.length > 0) {
        await addSavedGroupsBatch(captured);
        await incrementSavedCount();
      }

      await updateBadge();
      return captured;
    }

    case MSG.RESTORE_GROUP: {
      const { groupId } = message.payload as { groupId: string };
      const groups = await getSavedGroups();
      const target = groups.find((g) => g.id === groupId);
      if (!target) return null;

      const settings = await getSettings();
      const newGroupId = await restoreGroup(target);
      await incrementRestoredCount();

      if (settings.closeAfterRestore) {
        await removeSavedGroup(groupId);
        await updateBadge();
      }

      return newGroupId;
    }

    case MSG.DELETE_GROUP: {
      const { groupId } = message.payload as { groupId: string };
      const updated = await removeSavedGroup(groupId);
      await updateBadge();
      return updated;
    }

    case MSG.UPDATE_GROUP: {
      const { groupId, title, color } = message.payload as {
        groupId: string;
        title?: string;
        color?: chrome.tabGroups.ColorEnum;
      };
      return updateSavedGroup(groupId, { title, color });
    }

    case MSG.GET_SETTINGS:
      return getSettings();

    case MSG.UPDATE_SETTINGS: {
      const settings = await updateSettings(message.payload as Partial<Settings>);
      await syncAutoSaveAlarm();
      await updateBadge();
      return settings;
    }

    case MSG.GET_STATS:
      return getSessionStats();

    case MSG.EXPORT_DATA: {
      const [groups, settings] = await Promise.all([getSavedGroups(), getSettings()]);
      return { version: "0.1.0", exportedAt: Date.now(), groups, settings };
    }

    case MSG.IMPORT_DATA: {
      const data = message.payload as { groups?: SavedGroup[]; settings?: Partial<Settings> };
      if (Array.isArray(data.groups)) {
        const existing = await getSavedGroups();
        const existingIds = new Set(existing.map((g) => g.id));
        const newGroups = data.groups.filter((g) => !existingIds.has(g.id));
        await setSavedGroups([...existing, ...newGroups]);
      }
      if (data.settings) {
        await updateSettings(data.settings);
      }
      await updateBadge();
      return getSavedGroups();
    }

    case MSG.SEARCH_GROUPS: {
      const { query } = message.payload as { query: string };
      const groups = await getSavedGroups();
      return searchGroups(groups, query);
    }

    default:
      return null;
  }
}

// --- Helpers ---

async function updateBadge(): Promise<void> {
  const settings = await getSettings();

  if (!settings.showBadge) {
    await chrome.action.setBadgeText({ text: "" });
    return;
  }

  const groups = await getSavedGroups();
  const text = groups.length > 0 ? String(groups.length) : "";
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR });
}

async function syncAutoSaveAlarm(): Promise<void> {
  await chrome.alarms.clear(AUTO_SAVE_ALARM_NAME);
  const settings = await getSettings();

  if (settings.autoSave) {
    chrome.alarms.create(AUTO_SAVE_ALARM_NAME, {
      periodInMinutes: settings.autoSaveIntervalMin,
    });
  }
}

async function autoSaveAllGroups(): Promise<void> {
  const [windows, settings, existing] = await Promise.all([
    chrome.windows.getAll({ populate: false }),
    getSettings(),
    getSavedGroups(),
  ]);

  const toSave: SavedGroup[] = [];

  for (const win of windows) {
    if (win.id === undefined) continue;
    const captured = await captureAllGroups(win.id);

    for (const group of captured) {
      if (settings.duplicateDetection) {
        const allToCheck = [...existing, ...toSave];
        const dups = findDuplicates(group, allToCheck);
        if (dups.length > 0) continue;
      }
      toSave.push(group);
    }
  }

  if (toSave.length > 0) {
    await addSavedGroupsBatch(toSave);
  }

  await updateBadge();
}
