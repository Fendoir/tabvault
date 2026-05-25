import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateId,
  computeSimilarity,
  findDuplicates,
  formatTimeAgo,
  searchGroups,
  captureTabGroup,
} from "../src/utils/groups";
import type { SavedGroup } from "../src/utils/types";

function makeGroup(overrides: Partial<SavedGroup> = {}): SavedGroup {
  return {
    id: generateId(),
    title: "Test Group",
    color: "blue",
    tabs: [],
    savedAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

describe("generateId", () => {
  it("returns a string", () => {
    expect(typeof generateId()).toBe("string");
  });

  it("returns unique values on consecutive calls", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });

  it("matches UUID v4 format", () => {
    const id = generateId();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe("computeSimilarity", () => {
  it("returns 1.0 for identical URL sets", () => {
    const a = makeGroup({
      tabs: [
        { url: "https://a.com", title: "A", pinned: false, index: 0 },
        { url: "https://b.com", title: "B", pinned: false, index: 1 },
      ],
    });
    const b = makeGroup({
      tabs: [
        { url: "https://a.com", title: "A", pinned: false, index: 0 },
        { url: "https://b.com", title: "B", pinned: false, index: 1 },
      ],
    });
    expect(computeSimilarity(a, b)).toBe(1);
  });

  it("returns 0.0 for completely disjoint sets", () => {
    const a = makeGroup({
      tabs: [{ url: "https://a.com", title: "A", pinned: false, index: 0 }],
    });
    const b = makeGroup({
      tabs: [{ url: "https://b.com", title: "B", pinned: false, index: 0 }],
    });
    expect(computeSimilarity(a, b)).toBe(0);
  });

  it("returns correct Jaccard index for partial overlap", () => {
    const a = makeGroup({
      tabs: [
        { url: "https://a.com", title: "A", pinned: false, index: 0 },
        { url: "https://b.com", title: "B", pinned: false, index: 1 },
        { url: "https://c.com", title: "C", pinned: false, index: 2 },
      ],
    });
    const b = makeGroup({
      tabs: [
        { url: "https://b.com", title: "B", pinned: false, index: 0 },
        { url: "https://c.com", title: "C", pinned: false, index: 1 },
        { url: "https://d.com", title: "D", pinned: false, index: 2 },
      ],
    });
    // intersection: {b, c} = 2, union: {a, b, c, d} = 4 => 0.5
    expect(computeSimilarity(a, b)).toBe(0.5);
  });

  it("returns 0 for two empty groups", () => {
    expect(computeSimilarity(makeGroup(), makeGroup())).toBe(0);
  });
});

describe("findDuplicates", () => {
  it("returns matching groups above threshold", () => {
    const existing = [
      makeGroup({
        id: "dup",
        tabs: [
          { url: "https://a.com", title: "A", pinned: false, index: 0 },
          { url: "https://b.com", title: "B", pinned: false, index: 1 },
        ],
      }),
    ];
    const newGroup = makeGroup({
      tabs: [
        { url: "https://a.com", title: "A", pinned: false, index: 0 },
        { url: "https://b.com", title: "B", pinned: false, index: 1 },
      ],
    });
    const dups = findDuplicates(newGroup, existing);
    expect(dups).toHaveLength(1);
    expect(dups[0].id).toBe("dup");
  });

  it("returns empty array when no duplicates", () => {
    const existing = [
      makeGroup({
        tabs: [{ url: "https://x.com", title: "X", pinned: false, index: 0 }],
      }),
    ];
    const newGroup = makeGroup({
      tabs: [{ url: "https://y.com", title: "Y", pinned: false, index: 0 }],
    });
    expect(findDuplicates(newGroup, existing)).toHaveLength(0);
  });

  it("handles empty existing array", () => {
    expect(findDuplicates(makeGroup(), [])).toHaveLength(0);
  });
});

describe("formatTimeAgo", () => {
  it("returns 'just now' for recent timestamps", () => {
    expect(formatTimeAgo(Date.now() - 30_000)).toBe("just now");
  });

  it("returns minutes ago", () => {
    expect(formatTimeAgo(Date.now() - 5 * 60_000)).toBe("5m ago");
  });

  it("returns hours ago", () => {
    expect(formatTimeAgo(Date.now() - 3 * 3_600_000)).toBe("3h ago");
  });

  it("returns 'yesterday' for 24-48 hours ago", () => {
    expect(formatTimeAgo(Date.now() - 30 * 3_600_000)).toBe("yesterday");
  });

  it("returns days ago for 2-7 days", () => {
    expect(formatTimeAgo(Date.now() - 4 * 86_400_000)).toBe("4d ago");
  });

  it("returns formatted date for older timestamps", () => {
    const old = new Date(2025, 0, 15).getTime(); // Jan 15, 2025
    expect(formatTimeAgo(old)).toBe("Jan 15");
  });
});

describe("searchGroups", () => {
  const groups: SavedGroup[] = [
    makeGroup({
      title: "Work Research",
      tabs: [
        { url: "https://github.com/repo", title: "GitHub Repo", pinned: false, index: 0 },
        { url: "https://docs.google.com", title: "Google Docs", pinned: false, index: 1 },
      ],
    }),
    makeGroup({
      title: "Shopping",
      tabs: [
        { url: "https://amazon.com/cart", title: "Amazon Cart", pinned: false, index: 0 },
      ],
    }),
    makeGroup({
      title: "Music",
      tabs: [
        { url: "https://spotify.com", title: "Spotify", pinned: false, index: 0 },
      ],
    }),
  ];

  it("matches group titles case-insensitively", () => {
    expect(searchGroups(groups, "work")).toHaveLength(1);
    expect(searchGroups(groups, "SHOPPING")).toHaveLength(1);
  });

  it("matches tab titles", () => {
    expect(searchGroups(groups, "github")).toHaveLength(1);
  });

  it("matches tab URLs", () => {
    expect(searchGroups(groups, "amazon.com")).toHaveLength(1);
  });

  it("returns empty array for no matches", () => {
    expect(searchGroups(groups, "nonexistent")).toHaveLength(0);
  });

  it("returns all groups for empty query", () => {
    expect(searchGroups(groups, "")).toHaveLength(3);
    expect(searchGroups(groups, "  ")).toHaveLength(3);
  });
});

describe("captureTabGroup", () => {
  beforeEach(() => {
    vi.mocked(chrome.tabGroups.get).mockResolvedValue({
      id: 1,
      title: "Dev",
      color: "green",
      collapsed: false,
      windowId: 1,
    });
  });

  it("captures group metadata and tabs", async () => {
    vi.mocked(chrome.tabs.query).mockResolvedValue([
      { id: 10, url: "https://github.com", title: "GitHub", pinned: false, index: 0, groupId: 1 } as chrome.tabs.Tab,
      { id: 11, url: "https://vscode.dev", title: "VS Code", pinned: true, index: 1, groupId: 1 } as chrome.tabs.Tab,
    ]);

    const group = await captureTabGroup(1);
    expect(group.title).toBe("Dev");
    expect(group.color).toBe("green");
    expect(group.tabs).toHaveLength(2);
    expect(group.tabs[0].url).toBe("https://github.com");
    expect(group.tabs[1].pinned).toBe(true);
  });

  it("filters out non-restorable URLs", async () => {
    vi.mocked(chrome.tabs.query).mockResolvedValue([
      { id: 10, url: "https://github.com", title: "GitHub", pinned: false, index: 0, groupId: 1 } as chrome.tabs.Tab,
      { id: 11, url: "chrome://settings", title: "Settings", pinned: false, index: 1, groupId: 1 } as chrome.tabs.Tab,
      { id: 12, url: "chrome-extension://abc/popup.html", title: "Ext", pinned: false, index: 2, groupId: 1 } as chrome.tabs.Tab,
    ]);

    const group = await captureTabGroup(1);
    expect(group.tabs).toHaveLength(1);
    expect(group.tabs[0].url).toBe("https://github.com");
  });

  it("defaults title to 'Untitled' when group has no title", async () => {
    vi.mocked(chrome.tabGroups.get).mockResolvedValue({
      id: 1,
      title: "",
      color: "grey",
      collapsed: false,
      windowId: 1,
    });
    vi.mocked(chrome.tabs.query).mockResolvedValue([
      { id: 10, url: "https://example.com", title: "Example", pinned: false, index: 0, groupId: 1 } as chrome.tabs.Tab,
    ]);

    const group = await captureTabGroup(1);
    expect(group.title).toBe("Untitled");
  });
});
