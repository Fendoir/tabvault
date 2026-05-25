// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

/**
 * Core types and constants for TabVault.
 */

export interface SavedTab {
  url: string;
  title: string;
  favIconUrl?: string;
  pinned: boolean;
  index: number;
}

export interface SavedGroup {
  id: string;
  title: string;
  color: chrome.tabGroups.ColorEnum;
  tabs: SavedTab[];
  savedAt: number;
  updatedAt: number;
}

export interface Settings {
  autoSave: boolean;
  autoSaveIntervalMin: number;
  maxSavedGroups: number;
  showBadge: boolean;
  closeAfterRestore: boolean;
  duplicateDetection: boolean;
  onboardingDone: boolean;
}

export interface SessionStats {
  groupsSaved: number;
  groupsRestored: number;
  since: number;
}

export interface ExportData {
  version: string;
  exportedAt: number;
  groups: SavedGroup[];
  settings: Settings;
}

// --- Constants ---

export const DEFAULT_SETTINGS: Settings = {
  autoSave: false,
  autoSaveIntervalMin: 15,
  maxSavedGroups: 0,
  showBadge: true,
  closeAfterRestore: false,
  duplicateDetection: true,
  onboardingDone: false,
};

export const MAX_SAVED_GROUPS = 500;
export const BADGE_COLOR = "#10B981";
export const AUTO_SAVE_ALARM_NAME = "auto-save";
export const DUPLICATE_SIMILARITY_THRESHOLD = 0.7;

/**
 * Maps Chrome's tab group color names to hex values for UI rendering.
 */
export const GROUP_COLOR_MAP: Record<string, string> = {
  grey: "#5F6368",
  blue: "#1A73E8",
  red: "#D93025",
  yellow: "#F9AB00",
  green: "#188038",
  pink: "#D01884",
  purple: "#A142F4",
  cyan: "#007B83",
  orange: "#E8710A",
};

// --- Message types ---

export const MSG = {
  GET_GROUPS: "get-groups",
  SAVE_GROUP: "save-group",
  SAVE_ALL_GROUPS: "save-all-groups",
  RESTORE_GROUP: "restore-group",
  DELETE_GROUP: "delete-group",
  UPDATE_GROUP: "update-group",
  GET_SETTINGS: "get-settings",
  UPDATE_SETTINGS: "update-settings",
  GET_STATS: "get-stats",
  EXPORT_DATA: "export-data",
  IMPORT_DATA: "import-data",
  SEARCH_GROUPS: "search-groups",
} as const;

export type MessageType = (typeof MSG)[keyof typeof MSG];
