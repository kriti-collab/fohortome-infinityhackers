import { useCallback, useEffect, useState } from "react";
import { resolveArea, type Area } from "@/data/organisations";

const STORAGE_KEY = "fohortome-location";

function readLocation(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

/** The visitor's free-text location, remembered on this device. */
export function useLocation(): [string, (next: string) => void] {
  const [location, setLocation] = useState("");

  useEffect(() => {
    setLocation(readLocation());
  }, []);

  const update = useCallback((next: string) => {
    setLocation(next);
    try {
      if (next.trim() === "") window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be unavailable (private mode); the choice still applies now.
    }
  }, []);

  return [location, update];
}

/** The area a saved location resolves to, or null when it isn't recognised. */
export function useResolvedArea(location: string): Area | null {
  return location.trim() ? resolveArea(location) : null;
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
