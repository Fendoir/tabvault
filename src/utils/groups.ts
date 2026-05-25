// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

import type { SavedGroup, SavedTab } from "./types";
import { DUPLICATE_SIMILARITY_THRESHOLD } from "./types";

/**
 * Tab group capture, restore, and utility functions.
 */

// --- ID Generation ---

export function generateId(): string {
  return crypto.randomUUID();
}

// --- Capture ---

const NON_RESTORABLE_PROTOCOLS = ["chrome:", "chrome-extension:", "edge:", "about:", "devtools:"];

function isRestorableUrl(url: string): boolean {
  return !NON_RESTORABLE_PROTOCOLS.some((protocol) => url.startsWith(protocol));
}

export async function captureTabGroup(groupId: number): Promise<SavedGroup> {
  const group = await chrome.tabGroups.get(groupId);
  const tabs = await chrome.tabs.query({ groupId });

  const savedTabs: SavedTab[] = tabs
    .filter((tab) => tab.url && isRestorableUrl(tab.url))
    .map((tab, index) => ({
      url: tab.url || "",
      title: tab.title || "",
      favIconUrl: tab.favIconUrl,
      pinned: tab.pinned || false,
      index,
    }));

  return {
    id: generateId(),
    title: group.title || "Untitled",
    color: group.color,
    tabs: savedTabs,
    savedAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export async function captureAllGroups(windowId: number): Promise<SavedGroup[]> {
  const groups = await chrome.tabGroups.query({ windowId });
  const captured: SavedGroup[] = [];

  for (const group of groups) {
    const saved = await captureTabGroup(group.id);
    if (saved.tabs.length > 0) {
      captured.push(saved);
    }
  }

  return captured;
}

// --- Restore ---

export async function restoreGroup(savedGroup: SavedGroup, windowId?: number): Promise<number> {
  if (!windowId) {
    const currentWindow = await chrome.windows.getCurrent();
    windowId = currentWindow.id;
  }

  const created = await Promise.all(
    savedGroup.tabs.map((tab) =>
      chrome.tabs.create({
        url: tab.url,
        pinned: tab.pinned,
        windowId,
        active: false,
      }),
    ),
  );

  const tabIds = created.filter((t) => t.id !== undefined).map((t) => t.id as number);

  if (tabIds.length === 0) {
    return -1;
  }

  const newGroupId = await chrome.tabs.group({
    tabIds,
    createProperties: { windowId },
  });

  await chrome.tabGroups.update(newGroupId, {
    title: savedGroup.title,
    color: savedGroup.color,
    collapsed: false,
  });

  return newGroupId;
}

// --- Similarity & Duplicate Detection ---

export function computeSimilarity(a: SavedGroup, b: SavedGroup): number {
  const urlsA = new Set(a.tabs.map((t) => t.url));
  const urlsB = new Set(b.tabs.map((t) => t.url));

  if (urlsA.size === 0 && urlsB.size === 0) return 0;

  let intersection = 0;
  for (const url of urlsA) {
    if (urlsB.has(url)) intersection++;
  }

  const union = urlsA.size + urlsB.size - intersection;
  if (union === 0) return 0;

  return intersection / union;
}

export function findDuplicates(newGroup: SavedGroup, existing: SavedGroup[]): SavedGroup[] {
  return existing.filter(
    (candidate) => computeSimilarity(newGroup, candidate) >= DUPLICATE_SIMILARITY_THRESHOLD,
  );
}

// --- Search ---

export function searchGroups(groups: SavedGroup[], query: string): SavedGroup[] {
  if (!query.trim()) return groups;

  const lowerQuery = query.toLowerCase();

  return groups.filter((group) => {
    if (group.title.toLowerCase().includes(lowerQuery)) return true;

    return group.tabs.some(
      (tab) =>
        tab.title.toLowerCase().includes(lowerQuery) || tab.url.toLowerCase().includes(lowerQuery),
    );
  });
}

// --- Formatting ---

export function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay === 1) return "yesterday";
  if (diffDay < 7) return `${diffDay}d ago`;

  const date = new Date(timestamp);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[date.getMonth()]} ${date.getDate()}`;
}
