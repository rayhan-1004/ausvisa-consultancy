"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[AppError]", error);
  }, [error]);

  return (
    <section className="flex flex-1 items-center justify-center bg-ivory-50 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-lg rounded-xl border border-border-subtle bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-950 text-gold-400">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-gold-600">
          Unexpected Error
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          We ran into an unexpected error while loading this page. Please try
          again, or return to the home page.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
          <Link
            href="/"
            className={buttonClasses({ variant: "secondary", size: "md" })}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
