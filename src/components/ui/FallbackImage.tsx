"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * An image that removes itself when it fails to load (e.g. an external photo
 * host is unreachable), so the background behind it shows instead of a broken
 * image icon and its alt text.
 */
export function FallbackImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // An image that failed before hydration never fires onError.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed) return null;
  return <Image {...props} ref={img} alt={props.alt} onError={() => setFailed(true)} />;
}
