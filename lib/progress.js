'use client';
import { useSyncExternalStore } from 'react';

/* التقدم والدرجات محفوظين على الجهاز نفسه */
const KEY = 'seven-days-v1';
const EMPTY = {};
let cache = null;
const listeners = new Set();

function read() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || EMPTY; } catch { cache = EMPTY; }
  return cache;
}
export function saveProgress(id, patch) {
  const all = read();
  cache = { ...all, [id]: { ...all[id], ...patch } };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* التخزين مقفول: الموقع يفضل شغال */ }
  listeners.forEach((f) => f());
}
export const getProgress = (id) => read()[id] || EMPTY;
export function useProgress() {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, read, () => EMPTY);
}
