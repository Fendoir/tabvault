// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

import { sendMessage } from "../utils/messaging";
import type { ExportData, SavedGroup, Settings } from "../utils/types";
import { MSG } from "../utils/types";

// --- DOM ---

const onboardingEl = document.getElementById("onboarding") as HTMLElement;
const btnFinishOnboarding = document.getElementById("btn-finish-onboarding") as HTMLElement;

const optAutoSave = document.getElementById("opt-auto-save") as HTMLInputElement;
const optAutoSaveInterval = document.getElementById("opt-auto-save-interval") as HTMLSelectElement;
const optBadge = document.getElementById("opt-badge") as HTMLInputElement;
const optDuplicate = document.getElementById("opt-duplicate") as HTMLInputElement;
const optCloseRestore = document.getElementById("opt-close-restore") as HTMLInputElement;

const btnExport = document.getElementById("btn-export") as HTMLElement;
const btnImport = document.getElementById("btn-import") as HTMLElement;
const fileImport = document.getElementById("file-import") as HTMLInputElement;
const btnClearAll = document.getElementById("btn-clear-all") as HTMLElement;

// --- State ---

let settings: Settings;

// --- Init ---

async function init() {
  settings = await sendMessage<Settings>(MSG.GET_SETTINGS);

  if (!settings.onboardingDone) {
    onboardingEl.classList.remove("hidden");
  }

  optAutoSave.checked = settings.autoSave;
  optAutoSaveInterval.value = String(settings.autoSaveIntervalMin);
  optBadge.checked = settings.showBadge;
  optDuplicate.checked = settings.duplicateDetection;
  optCloseRestore.checked = settings.closeAfterRestore;
}

// --- Onboarding ---

btnFinishOnboarding.addEventListener("click", async () => {
  await save({ onboardingDone: true });
  onboardingEl.classList.add("hidden");
});

// --- Settings ---

optAutoSave.addEventListener("change", () => save({ autoSave: optAutoSave.checked }));
optAutoSaveInterval.addEventListener("change", () =>
  save({ autoSaveIntervalMin: Number(optAutoSaveInterval.value) }),
);
optBadge.addEventListener("change", () => save({ showBadge: optBadge.checked }));
optDuplicate.addEventListener("change", () => save({ duplicateDetection: optDuplicate.checked }));
optCloseRestore.addEventListener("change", () =>
  save({ closeAfterRestore: optCloseRestore.checked }),
);

// --- Import / Export ---

btnExport.addEventListener("click", async () => {
  const data = await sendMessage<ExportData>(MSG.EXPORT_DATA);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tabvault-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

btnImport.addEventListener("click", () => fileImport.click());

fileImport.addEventListener("change", async () => {
  const file = fileImport.files?.[0];
  if (!file) return;

  try {
    const imported = JSON.parse(await file.text());

    if (imported.groups || imported.settings) {
      await sendMessage(MSG.IMPORT_DATA, {
        groups: Array.isArray(imported.groups) ? imported.groups : undefined,
        settings: imported.settings || undefined,
      });
      alert("Import successful.");
    } else {
      alert("Invalid backup file: no groups or settings found.");
    }
  } catch {
    alert("Invalid JSON file.");
  }

  fileImport.value = "";
});

// --- Clear all ---

btnClearAll.addEventListener("click", async () => {
  if (!confirm("Delete all saved groups? This cannot be undone.")) return;

  await sendMessage(MSG.IMPORT_DATA, { groups: [] as SavedGroup[] });
  alert("All groups cleared.");
});

// --- Helpers ---

async function save(partial: Partial<Settings>) {
  settings = await sendMessage<Settings>(MSG.UPDATE_SETTINGS, partial);
}

// --- Start ---
init();
