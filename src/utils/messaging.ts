// Copyright (c) 2025-2026 CleanLayer. All rights reserved. See LICENSE.

import type { MessageType } from "./types";

/**
 * Type-safe messaging between popup/options and the service worker.
 * Handles timeouts and chrome.runtime.lastError gracefully.
 */

const MESSAGE_TIMEOUT_MS = 5000;

export function sendMessage<T>(type: MessageType, payload?: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`Message "${type}" timed out after ${MESSAGE_TIMEOUT_MS}ms`));
    }, MESSAGE_TIMEOUT_MS);

    chrome.runtime.sendMessage({ type, payload }, (response) => {
      clearTimeout(timeout);
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response as T);
    });
  });
}
