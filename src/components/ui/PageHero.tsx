import * as React from "react";
import Image from "next/image";
import type { SitePhoto } from "@/config/photos";

/** Page opener: text on sky, photograph running off the right edge. */
export function PageHero({
  title,
  intro,
  photo,
  before,
  children,
}: {
  title: string;
  intro?: string;
  photo?: SitePhoto;
  /** Back link or similar, above the title */
  before?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative bg-sky">
      {photo ? (
        <div className="relative h-48 overflow-hidden sm:h-64 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[42%]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="hero-photo object-cover"
            style={{ objectPosition: photo.position }}
          />
        </div>
      ) : null}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={[
            "py-9 sm:py-14",
            photo
              ? "lg:flex lg:min-h-[23rem] lg:w-[54%] lg:flex-col lg:justify-center lg:py-16"
              : "max-w-3xl lg:py-16",
          ].join(" ")}
        >
          {before ? <div className="mb-5">{before}</div> : null}
          <h1 className="animate-fade-up text-4xl font-semibold leading-[1.05] tracking-tight text-navy-950 sm:text-5xl">
            {title}
          </h1>
          {intro ? (
            <p className="animate-fade-up anim-delay-1 mt-4 max-w-xl text-base leading-relaxed text-ink-700 sm:text-lg">
              {intro}
            </p>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}
