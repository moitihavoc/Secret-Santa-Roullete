"use client";
import { useSyncExternalStore } from "react";

// Tiny localStorage store: persistent browser data without any login.
const listeners = new Set<() => void>();

export function setStored(key: string, value: string) {
  localStorage.setItem(key, value);
  listeners.forEach((l) => l());
}

/** Raw string from localStorage (null on the server and before first read). */
export function useStored(key: string): string | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      window.addEventListener("storage", cb);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => localStorage.getItem(key),
    () => null,
  );
}

export type CreatedSecret = { id: string; title: string; at: number };
export const CREATED_KEY = "santa:created";

export function parseCreated(raw: string | null): CreatedSecret[] {
  try {
    return raw ? (JSON.parse(raw) as CreatedSecret[]) : [];
  } catch {
    return [];
  }
}
