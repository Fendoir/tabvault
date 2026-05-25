// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

import { formatTimeAgo, searchGroups } from "../utils/groups";
import { sendMessage } from "../utils/messaging";
import type { SavedGroup } from "../utils/types";
import { GROUP_COLOR_MAP, MSG } from "../utils/types";

// --- DOM ---

const btnSaveAll = document.getElementById("btn-save-all") as HTMLElement;
const searchInput = document.getElementById("search-input") as HTMLInputElement;
const groupsList = document.getElementById("groups-list") as HTMLElement;
const emptyState = document.getElementById("empty-state") as HTMLElement;
const groupsCount = document.getElementById("groups-count") as HTMLElement;
const btnOptions = document.getElementById("btn-options") as HTMLElement;

// --- State ---

let cachedGroups: SavedGroup[] = [];

// --- Init ---

async function init() {
  try {
    cachedGroups = await sendMessage<SavedGroup[]>(MSG.GET_GROUPS);
    renderGroups(cachedGroups);
    updateGroupsCount(cachedGroups.length);
  } catch {
    // Service worker may not be ready yet
  }
}

// --- Handlers ---

btnSaveAll.addEventListener("click", async () => {
  btnSaveAll.textContent = "Saving...";
  btnSaveAll.classList.add("opacity-50", "pointer-events-none");

  try {
    const win = await chrome.windows.getCurrent();
    const groups = await sendMessage<SavedGroup[]>(MSG.SAVE_ALL_GROUPS, { windowId: win.id });

    btnSaveAll.textContent = groups.length > 0 ? `${groups.length} saved!` : "No groups found";

    cachedGroups = await sendMessage<SavedGroup[]>(MSG.GET_GROUPS);
    renderGroups(cachedGroups);
    updateGroupsCount(cachedGroups.length);
  } catch {
    btnSaveAll.textContent = "Error";
  }

  btnSaveAll.classList.remove("opacity-50", "pointer-events-none");
  setTimeout(() => {
    btnSaveAll.textContent = "Save all";
  }, 2000);
});

let searchTimeout: ReturnType<typeof setTimeout>;

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    const query = searchInput.value.trim();
    const results = query ? searchGroups(cachedGroups, query) : cachedGroups;
    renderGroups(results);
  }, 150);
});

btnOptions.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

// --- Rendering ---

function renderGroups(groups: SavedGroup[]) {
  groupsList.innerHTML = "";

  if (groups.length === 0) {
    groupsList.appendChild(emptyState);
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  const sorted = [...groups].sort((a, b) => b.savedAt - a.savedAt);
  for (const group of sorted) {
    groupsList.appendChild(createGroupCard(group));
  }
}

function createGroupCard(group: SavedGroup): HTMLElement {
  const card = document.createElement("div");
  card.className = "bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden";

  // Header row
  const header = document.createElement("div");
  header.className =
    "flex items-center justify-between px-3.5 py-2.5 cursor-pointer hover:bg-white/[0.02] transition-colors";

  const left = document.createElement("div");
  left.className = "flex items-center gap-2.5 min-w-0 flex-1";

  const colorDot = document.createElement("div");
  colorDot.className = "w-2.5 h-2.5 rounded-full shrink-0";
  colorDot.style.backgroundColor = GROUP_COLOR_MAP[group.color] || GROUP_COLOR_MAP.grey;

  const info = document.createElement("div");
  info.className = "min-w-0 flex-1";

  const title = document.createElement("div");
  title.className = "text-[12px] font-medium text-white/80 truncate";
  title.textContent = group.title;

  const meta = document.createElement("div");
  meta.className = "text-[10px] text-white/25 mt-0.5";
  meta.textContent = `${group.tabs.length} tab${group.tabs.length !== 1 ? "s" : ""} · ${formatTimeAgo(group.savedAt)}`;

  info.appendChild(title);
  info.appendChild(meta);
  left.appendChild(colorDot);
  left.appendChild(info);

  const actions = document.createElement("div");
  actions.className = "flex items-center gap-1.5 ml-2 shrink-0";

  const restoreBtn = document.createElement("button");
  restoreBtn.type = "button";
  restoreBtn.className =
    "text-[10px] font-medium px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all";
  restoreBtn.textContent = "Open";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className =
    "text-[10px] font-medium px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-white/30 hover:text-red-400 hover:border-red-500/20 hover:bg-red-500/10 transition-all";
  deleteBtn.textContent = "\u00D7";

  actions.appendChild(restoreBtn);
  actions.appendChild(deleteBtn);

  header.appendChild(left);
  header.appendChild(actions);
  card.appendChild(header);

  // Expandable tab list
  const tabList = document.createElement("div");
  tabList.className = "hidden border-t border-white/[0.04] px-3.5 py-2 space-y-1";

  for (const tab of group.tabs) {
    const tabRow = document.createElement("div");
    tabRow.className = "flex items-center gap-2 text-[10px]";

    const favicon = document.createElement("img");
    favicon.className = "w-3 h-3 rounded-sm shrink-0";
    favicon.src = tab.favIconUrl || "";
    favicon.alt = "";
    favicon.onerror = () => {
      favicon.style.display = "none";
    };

    const tabTitle = document.createElement("span");
    tabTitle.className = "text-white/40 truncate";
    tabTitle.textContent = tab.title || tab.url;

    tabRow.appendChild(favicon);
    tabRow.appendChild(tabTitle);
    tabList.appendChild(tabRow);
  }

  card.appendChild(tabList);

  // Event listeners
  header.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    tabList.classList.toggle("hidden");
  });

  restoreBtn.addEventListener("click", async () => {
    restoreBtn.textContent = "...";
    restoreBtn.classList.add("opacity-50", "pointer-events-none");

    try {
      await sendMessage(MSG.RESTORE_GROUP, { groupId: group.id });
      restoreBtn.textContent = "Done!";

      cachedGroups = await sendMessage<SavedGroup[]>(MSG.GET_GROUPS);
      updateGroupsCount(cachedGroups.length);
    } catch {
      restoreBtn.textContent = "Error";
    }

    setTimeout(() => {
      restoreBtn.textContent = "Open";
      restoreBtn.classList.remove("opacity-50", "pointer-events-none");
    }, 1500);
  });

  deleteBtn.addEventListener("click", async () => {
    try {
      cachedGroups = await sendMessage<SavedGroup[]>(MSG.DELETE_GROUP, {
        groupId: group.id,
      });
      renderGroups(cachedGroups);
      updateGroupsCount(cachedGroups.length);
    } catch {
      // ignore
    }
  });

  return card;
}

function updateGroupsCount(count: number) {
  groupsCount.textContent = `${count} group${count !== 1 ? "s" : ""} saved`;
}

// --- Start ---
init();
