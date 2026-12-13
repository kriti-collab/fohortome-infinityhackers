import { useCallback, useEffect, useState } from "react";
import { AREA_CHOICES, type Area } from "@/data/organisations";

const STORAGE_KEY = "fohortome-area";

function readArea(): Area | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return AREA_CHOICES.includes(value as Area) ? (value as Area) : null;
  } catch {
    return null;
  }
}

/** The visitor's area choice, remembered on this device. */
export function useArea(): [Area | null, (area: Area | null) => void] {
  const [area, setArea] = useState<Area | null>(null);

  useEffect(() => {
    setArea(readArea());
  }, []);

  const update = useCallback((next: Area | null) => {
    setArea(next);
    try {
      if (next === null) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be unavailable (private mode); the choice still applies now.
    }
  }, []);

  return [area, update];
}

/** Organisations located in or serving the chosen area first, name second. */
export function sortByArea<T extends { location: string; serves: string | null; name: string }>(
  orgs: T[],
  area: Area | null,
): T[] {
  if (!area) return orgs;
  const matches = (org: T) =>
    org.location.includes(area) || (org.serves !== null && org.serves.includes(area));
  return [...orgs].sort(
    (a, b) => Number(matches(b)) - Number(matches(a)) || a.name.localeCompare(b.name),
  );
}
