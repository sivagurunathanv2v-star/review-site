import Link from "next/link";
import { ArrowRight, GraduationCap, Layers } from "lucide-react";
import type { ManifestImage } from "@/types/v2v";

interface HeroProps {
  leadStudentImage?: ManifestImage;
  studentCount: number;
}

export function Hero({ leadStudentImage, studentCount }: HeroProps) {
  return (
    <section className="bg-v2v-bg pt-8 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Rule + Centered Headline + Bottom Rule */}
        <div className="border-y border-v2v-deep/20 py-5 sm:py-7 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-v2v-primary mb-2">
            V2V Tech – Vision To Value Technologies
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight text-v2v-text uppercase leading-[1.08]">
            Connecting Innovation, People &amp; Possibilities
          </h1>
        </div>

        {/* Full-Width Rounded Student Visit Hero Photograph with Purple Corner Accents */}
        <div className="relative mt-7">
          <div className="relative rounded-3xl overflow-hidden shadow-card-hover border border-purple-100 bg-v2v-deep aspect-[16/9] sm:aspect-[21/10]">
            {leadStudentImage ? (
              <img
                src={leadStudentImage.originalUrl}
                alt={leadStudentImage.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-v2v-deep to-v2v-primary" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-v2v-deep/80 via-v2v-deep/15 to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 sm:bottom-7 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-v2v-primary/90 backdrop-blur px-3 py-1 text-xs font-bold text-white mb-2">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Featured Student Visits ({studentCount} Original Photos)
                </span>
                <p className="text-sm sm:text-base text-purple-50/95 leading-relaxed">
                  Discover V2V Tech&apos;s journey through educational visits,
                  agricultural engagement, business partnerships and industry
                  interactions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/collections/students"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-v2v-deep hover:bg-purple-50 px-5 py-2.5 text-sm font-bold shadow-lg transition-colors"
                >
                  Explore Student Visits
                  <ArrowRight className="h-4 w-4 text-v2v-primary" />
                </Link>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-v2v-deep/60 hover:bg-v2v-deep/80 backdrop-blur text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <Layers className="h-4 w-4" />
                  All Collections
                </Link>
              </div>
            </div>
          </div>

          {/* Decorative Purple/Violet Corner Accent Blocks (matching reference) */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute -bottom-3 -right-3 -z-10 h-24 w-24 rounded-2xl bg-v2v-primary"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute -bottom-6 right-5 -z-10 h-16 w-16 rounded-2xl bg-v2v-accent/60"
          />
        </div>
      </div>
    </section>
  );
}
