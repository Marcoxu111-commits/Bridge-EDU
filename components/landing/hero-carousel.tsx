"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const PHOTOS = [
  {
    src: "/abc-chalkboard.jpg",
    alt: "The letters ABC chalked in colour on a blackboard",
    credit: "seecofsue",
    href: "https://www.flickr.com/photos/seecofsue/26013861611",
  },
  {
    src: "/english-class.jpg",
    alt: "A classroom of students writing during an English lesson",
    credit: "Rex Pe",
    href: "https://www.flickr.com/photos/41087714@N00/250121794",
  },
  {
    src: "/abc-books.jpg",
    alt: "Books and chalk in front of a chalkboard that reads ABC",
    credit: "homegets.com",
    href: "https://www.flickr.com/photos/homegetscom/49675607668",
  },
  {
    src: "/abc-slate.jpg",
    alt: "A small vintage slate with ABC written in chalk",
    credit: "IQRemix",
    href: "https://www.flickr.com/photos/iqremix/22257319729",
  },
];

const SLIDE_INTERVAL_MS = 3000;

/** Hero photo carousel: cycles through learning-environment photos
 * every few seconds with a soft slide-and-fade. */
export function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % PHOTOS.length),
      SLIDE_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, []);

  const active = PHOTOS[index];

  return (
    <figure>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-slate-100">
        {PHOTOS.map((photo, i) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className={cn(
              "object-cover transition-all duration-700 ease-out",
              i === index ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0",
            )}
          />
        ))}
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {PHOTOS.map((photo, i) => (
            <button
              key={photo.src}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${PHOTOS.length}`}
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                i === index ? "bg-white" : "bg-white/50 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      </div>
      <figcaption className="mt-2 text-xs leading-relaxed text-[#535a65]">
        {active.alt}. Photo by{" "}
        <a href={active.href} className="textLink font-semibold text-[#2448ab] underline decoration-[#4169e1]/50 underline-offset-4 hover:decoration-current">
          {active.credit}
        </a>{" "}
        via Flickr, CC BY 2.0.
      </figcaption>
    </figure>
  );
}
