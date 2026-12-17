"use client";

import "./globals.css";
import { useEffect } from "react";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full bg-slate-50 text-slate-900 font-sans">
        <main className="flex min-h-screen items-center justify-center p-6">
          <section className="w-full max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-red-600">
              Unexpected error
            </p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Something went wrong
            </h1>
            <p className="mt-3 text-slate-600">
              The application could not be displayed. Please try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
