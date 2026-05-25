import { describe, it, expect, beforeEach } from "vitest";
import {
  getSettings,
  updateSettings,
  getSavedGroups,
  addSavedGroup,
  removeSavedGroup,
  updateSavedGroup,
  getSessionStats,
  incrementSavedCount,
  incrementRestoredCount,
} from "../src/utils/storage";
import { DEFAULT_SETTINGS } from "../src/utils/types";
import type { SavedGroup } from "../src/utils/types";

function makeGroup(overrides: Partial<SavedGroup> = {}): SavedGroup {
  return {
    id: "test-id-1",
    title: "Test Group",
    color: "blue",
    tabs: [
      { url: "https://example.com", title: "Example", pinned: false, index: 0 },
    ],
    savedAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

beforeEach(async () => {
  await chrome.storage.local.clear();
  await chrome.storage.session.clear();
});

describe("getSettings", () => {
  it("returns default settings when storage is empty", async () => {
    const settings = await getSettings();
    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it("merges stored settings with defaults", async () => {
    await chrome.storage.local.set({ settings: { autoSave: true } });
    const settings = await getSettings();
    expect(settings.autoSave).toBe(true);
    expect(settings.showBadge).toBe(true);
  });
});

describe("updateSettings", () => {
  it("updates partial settings and preserves others", async () => {
    const result = await updateSettings({ autoSave: true, showBadge: false });
    expect(result.autoSave).toBe(true);
    expect(result.showBadge).toBe(false);
    expect(result.autoSaveIntervalMin).toBe(15);
  });

  it("ignores unknown keys", async () => {
    const result = await updateSettings({ unknownKey: "bad" } as never);
    expect("unknownKey" in result).toBe(false);
  });
});

describe("getSavedGroups", () => {
  it("returns empty array when storage is empty", async () => {
    const groups = await getSavedGroups();
    expect(groups).toEqual([]);
  });
});

describe("addSavedGroup", () => {
  it("adds a group and returns updated array", async () => {
    const group = makeGroup();
    const result = await addSavedGroup(group);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("test-id-1");
  });

  it("preserves existing groups when adding", async () => {
    await addSavedGroup(makeGroup({ id: "g1" }));
    const result = await addSavedGroup(makeGroup({ id: "g2" }));
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("g1");
    expect(result[1].id).toBe("g2");
  });
});

describe("removeSavedGroup", () => {
  it("removes group by ID", async () => {
    await addSavedGroup(makeGroup({ id: "g1" }));
    await addSavedGroup(makeGroup({ id: "g2" }));
    const result = await removeSavedGroup("g1");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g2");
  });

  it("returns unchanged array when ID not found", async () => {
    await addSavedGroup(makeGroup({ id: "g1" }));
    const result = await removeSavedGroup("nonexistent");
    expect(result).toHaveLength(1);
  });
});

describe("updateSavedGroup", () => {
  it("updates title and color", async () => {
    await addSavedGroup(makeGroup({ id: "g1", title: "Old", color: "blue" }));
    const result = await updateSavedGroup("g1", { title: "New", color: "red" });
    expect(result[0].title).toBe("New");
    expect(result[0].color).toBe("red");
  });

  it("updates the updatedAt timestamp", async () => {
    const before = Date.now();
    await addSavedGroup(makeGroup({ id: "g1", updatedAt: before - 10_000 }));
    const result = await updateSavedGroup("g1", { title: "Updated" });
    expect(result[0].updatedAt).toBeGreaterThanOrEqual(before);
  });

  it("returns unchanged array when ID not found", async () => {
    await addSavedGroup(makeGroup({ id: "g1" }));
    const result = await updateSavedGroup("nonexistent", { title: "Nope" });
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Test Group");
  });
});

describe("session stats", () => {
  it("returns default stats when empty", async () => {
    const stats = await getSessionStats();
    expect(stats.groupsSaved).toBe(0);
    expect(stats.groupsRestored).toBe(0);
  });

  it("increments saved count", async () => {
    await incrementSavedCount();
    await incrementSavedCount();
    const stats = await getSessionStats();
    expect(stats.groupsSaved).toBe(2);
  });

  it("increments restored count", async () => {
    await incrementRestoredCount();
    const stats = await getSessionStats();
    expect(stats.groupsRestored).toBe(1);
  });
});
