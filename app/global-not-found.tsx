import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "The page you are looking for does not exist.",
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full bg-slate-50 text-slate-900 font-sans">
        <main className="flex min-h-screen items-center justify-center p-6">
          <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              Error 404
            </p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Page not found
            </h1>
            <p className="mt-3 text-slate-600">
              The page you requested does not exist or may have been moved.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Return to dashboard
            </Link>
          </section>
        </main>
      </body>
    </html>
  );
}
