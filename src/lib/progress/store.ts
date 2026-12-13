import { useSyncExternalStore } from "react";
import {
  awardImage,
  checkIn,
  emptyProgress,
  parseProgress,
  recordDisposal,
  type ChallengeId,
  type DisposalOutcome,
  type Progress,
} from "./rules";

const STORAGE_KEY = "fohortome.progress.v1";

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  if (cache) return cache;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  cache = parseProgress(raw);
  return cache;
}

function write(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: progress stays for this visit only.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progress saved in this browser; null on the server and until the page is interactive. */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function recordImageAdvice(fingerprint: string, label: string) {
  const { progress, outcome } = awardImage(read(), fingerprint, label, new Date());
  if (outcome === "awarded") write(progress);
  return outcome;
}

export function recordCheckIn(challengeId: ChallengeId) {
  const { progress, outcome } = checkIn(read(), challengeId, new Date());
  if (outcome === "checked_in" || outcome === "completed") write(progress);
  return outcome;
}

export function logDisposal(
  fingerprint: string | null,
  method: string,
): DisposalOutcome {
  const { progress, outcome } = recordDisposal(read(), fingerprint, method, new Date());
  if (outcome === "awarded") write(progress);
  return outcome;
}

/** The fingerprint of an item that already has a logged disposal, if any. */
export function hasDisposal(progress: Progress | null, fingerprint: string | null): boolean {
  if (!progress || !fingerprint) return false;
  return progress.disposals.some((d) => d.fp === fingerprint);
}

export function resetProgress() {
  write(emptyProgress());
}
