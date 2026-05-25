import { vi } from "vitest";

const localStore: Record<string, unknown> = {};
const sessionStore: Record<string, unknown> = {};

const makeMockStorage = (store: Record<string, unknown>) => ({
  get: vi.fn(async (keys?: string | string[] | null) => {
    if (!keys) return { ...store };
    if (typeof keys === "string") return { [keys]: store[keys] };
    if (Array.isArray(keys)) {
      const result: Record<string, unknown> = {};
      for (const k of keys) {
        if (store[k] !== undefined) result[k] = store[k];
      }
      return result;
    }
    return {};
  }),
  set: vi.fn(async (items: Record<string, unknown>) => {
    Object.assign(store, items);
  }),
  remove: vi.fn(async (keys: string | string[]) => {
    const arr = Array.isArray(keys) ? keys : [keys];
    for (const k of arr) delete store[k];
  }),
  clear: vi.fn(async () => {
    for (const k of Object.keys(store)) delete store[k];
  }),
});

const chromeGlobal = {
  storage: {
    local: makeMockStorage(localStore),
    session: makeMockStorage(sessionStore),
    sync: makeMockStorage({}),
  },
  tabs: {
    query: vi.fn(async () => []),
    get: vi.fn(async () => ({})),
    create: vi.fn(async (props: Record<string, unknown>) => ({
      id: Math.floor(Math.random() * 10000),
      ...props,
    })),
    group: vi.fn(async () => 1),
    ungroup: vi.fn(async () => {}),
    onUpdated: { addListener: vi.fn() },
    onRemoved: { addListener: vi.fn() },
    onActivated: { addListener: vi.fn() },
  },
  tabGroups: {
    get: vi.fn(async () => ({
      id: 1,
      title: "Test Group",
      color: "blue" as const,
      collapsed: false,
      windowId: 1,
    })),
    query: vi.fn(async () => []),
    update: vi.fn(async () => ({})),
    move: vi.fn(async () => ({})),
    onCreated: { addListener: vi.fn() },
    onMoved: { addListener: vi.fn() },
    onRemoved: { addListener: vi.fn() },
    onUpdated: { addListener: vi.fn() },
  },
  windows: {
    getCurrent: vi.fn(async () => ({ id: 1 })),
    getAll: vi.fn(async () => [{ id: 1 }]),
  },
  alarms: {
    create: vi.fn(),
    clear: vi.fn(async () => true),
    onAlarm: { addListener: vi.fn() },
  },
  action: {
    setBadgeText: vi.fn(async () => {}),
    setBadgeBackgroundColor: vi.fn(async () => {}),
  },
  runtime: {
    onStartup: { addListener: vi.fn() },
    onInstalled: { addListener: vi.fn() },
    onMessage: { addListener: vi.fn() },
    openOptionsPage: vi.fn(),
    sendMessage: vi.fn(),
    lastError: null,
  },
};

Object.assign(globalThis, { chrome: chromeGlobal });

if (!globalThis.crypto?.randomUUID) {
  Object.defineProperty(globalThis, "crypto", {
    value: {
      ...globalThis.crypto,
      randomUUID: () =>
        "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }),
    },
  });
}
