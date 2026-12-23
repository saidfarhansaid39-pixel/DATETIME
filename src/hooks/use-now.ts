"use client";

import { useSyncExternalStore } from "react";

type NowStore = {
  subscribe: (cb: () => void) => () => void;
  getSnapshot: () => Date;
  getServerSnapshot: () => Date;
};

const stores = new Map<number, NowStore>();

function getStore(intervalMs: number): NowStore {
  const existing = stores.get(intervalMs);
  if (existing) return existing;
  let now = new Date();
  const listeners = new Set<() => void>();
  let timer: ReturnType<typeof setInterval> | null = null;
  const store: NowStore = {
    subscribe(cb) {
      listeners.add(cb);
      if (!timer) {
        timer = setInterval(() => {
          now = new Date();
          listeners.forEach((l) => l());
        }, intervalMs);
      }
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && timer) {
          clearInterval(timer);
          timer = null;
        }
      };
    },
    getSnapshot() {
      return now;
    },
    getServerSnapshot() {
      return new Date(Date.UTC(2026, 0, 1, 0, 0, 0));
    },
  };
  stores.set(intervalMs, store);
  return store;
}

export function useNow(intervalMs = 1000): Date {
  const store = getStore(intervalMs);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
