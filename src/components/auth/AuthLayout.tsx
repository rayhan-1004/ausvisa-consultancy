import * as React from "react";
import Image from "next/image";
import { photos } from "@/config/photos";

/** Form on the left, photograph filling the right half on wide screens. */
export function AuthLayout({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid flex-1 bg-white lg:grid-cols-2">
      <div className="flex items-center px-4 py-12 sm:px-6 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-navy-950">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-600">{intro}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden min-h-[44rem] bg-sky lg:block">
        <Image
          src={photos.operaReflection.src}
          alt={photos.operaReflection.alt}
          fill
          sizes="50vw"
          className="object-cover"
          style={{ objectPosition: photos.operaReflection.position }}
        />
      </div>
    </div>
  );
}
