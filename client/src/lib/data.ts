import { useEffect, useState } from "react";
import type { SignalSnapshot } from "@shared/schema";

/**
 * Static-only data loader. Fetches the snapshot from the deployed
 * /data/current.json so the bundle works on GitHub Pages, S3, or a
 * local preview without any backend.
 *
 * `import.meta.env.BASE_URL` is the Vite-resolved base path, which we
 * configure to "./" in vite.config.ts. We use a relative URL here
 * (no leading slash) so the same bundle works at any subpath.
 */

function dataUrl(file: string): string {
  // Vite's BASE_URL is "/" in dev and "./" in production builds.
  // We always want a relative path so deployments under subpaths work.
  const base = import.meta.env.BASE_URL || "./";
  return `${base.replace(/\/$/, "")}/data/${file}`.replace(/^\.\//, "./");
}

export async function fetchSnapshot(file = "current.json"): Promise<SignalSnapshot> {
  const res = await fetch(dataUrl(file), { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to load ${file}: ${res.status}`);
  return (await res.json()) as SignalSnapshot;
}

export function useSnapshot(file = "current.json") {
  const [data, setData] = useState<SignalSnapshot | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSnapshot(file)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  return { data, error, loading };
}
