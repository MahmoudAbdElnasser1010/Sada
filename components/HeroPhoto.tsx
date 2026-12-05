"use client";

import { useEffect, useRef, useState } from "react";
import { HeroArt } from "./HeroArt";

// Photo by Igor Savelev on Unsplash (free to use under the Unsplash License).
// https://unsplash.com/photos/a-modern-white-building-with-large-pillars-4JXAZrGaIdM
const PHOTO = "https://images.unsplash.com/photo-1745396121787-ba34c6a12cfa";
const src = (w: number) => `${PHOTO}?fm=jpg&q=75&w=${w}&h=${Math.round(w * 1.1)}&fit=crop&crop=entropy&auto=format`;

/** Hero image. Falls back to the illustration if the photo can't load (offline, blocked). */
export function HeroPhoto() {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // The error can fire before React hydrates; check once on mount.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <HeroArt />;

  return (
    <figure className="hero-photo">
      <img
        ref={img}
        src={src(900)}
        srcSet={`${src(600)} 600w, ${src(900)} 900w, ${src(1200)} 1200w`}
        sizes="(max-width: 1100px) 90vw, 520px"
        alt="A modern white public building with tall pillars against a blue sky"
        width={900}
        height={990}
        onError={() => setFailed(true)}
        fetchPriority="high"
      />
      <figcaption>
        Photo:{" "}
        <a href="https://unsplash.com/photos/a-modern-white-building-with-large-pillars-4JXAZrGaIdM" target="_blank" rel="noopener noreferrer">
          Igor Savelev, Unsplash
        </a>
      </figcaption>
    </figure>
  );
}
