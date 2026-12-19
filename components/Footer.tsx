import Link from "next/link";
import { Camera } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-navy text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-royal to-cyan">
                <Camera className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="font-display text-lg font-bold">PhotoReview</span>
                <p className="text-xs text-cyan">Explore. View. Review. Share.</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-white/70 max-w-md leading-relaxed">
              A curated, high-resolution photography gallery and community review
              platform built to showcase original photographs, authentic feedback,
              and organized collections.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white/90">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                <Link href="/gallery" className="hover:text-cyan transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-cyan transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery?sort=highest"
                  className="hover:text-cyan transition-colors"
                >
                  Highest Rated
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery?sort=most_reviewed"
                  className="hover:text-cyan transition-colors"
                >
                  Most Reviewed
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white/90">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                <Link href="/login" className="hover:text-cyan transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-cyan transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-cyan transition-colors">
                  My Profile & Favourites
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-cyan transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} PhotoReview. All original photographs preserved.</p>
          <p>Built with Next.js, Prisma, and Sharp.</p>
        </div>
      </div>
    </footer>
  );
}
