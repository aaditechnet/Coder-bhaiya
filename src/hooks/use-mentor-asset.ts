import { useEffect, useState } from "react";

export const MENTOR_FALLBACK_IMAGE = "/mentor-bhaiya.jpg";

const LOVABLE_HOST_SUFFIXES = [
  ".lovable.app",
  ".lovableproject.com",
  ".lovableproject-dev.com",
  ".lovable.dev",
  ".gpt-eng.com",
  ".gptengineer.run",
];

export function isLovableHosted(hostname?: string): boolean {
  if (!hostname) return false;
  const normalized = hostname.toLowerCase();
  return (
    normalized === "lovable.dev" ||
    normalized === "lovable.app" ||
    LOVABLE_HOST_SUFFIXES.some((suffix) => normalized.endsWith(suffix))
  );
}

/**
 * Resolves mentor artwork without causing 404 requests outside Lovable preview hosts.
 * Uses the local Coder Bhaiya portrait during SSR and on standalone hosts, and
 * upgrades to the pose-specific asset URL when hosted on Lovable domains.
 */
export function useMentorAssetSrc(poseUrl: string): string {
  const [src, setSrc] = useState(MENTOR_FALLBACK_IMAGE);

  useEffect(() => {
    if (isLovableHosted(window.location.hostname)) {
      setSrc(poseUrl);
    } else {
      setSrc(MENTOR_FALLBACK_IMAGE);
    }
  }, [poseUrl]);

  return src;
}
