import Link from "next/link";
import { ArrowRight, Camera, GraduationCap, Sparkles } from "lucide-react";
import type { ManifestImage } from "@/types/v2v";

interface StudentVisitShowcaseProps {
  studentImages: ManifestImage[];
  totalStudentCount: number;
}

export function StudentVisitShowcase({
  studentImages,
  totalStudentCount,
}: StudentVisitShowcaseProps) {
  const leadPhoto = studentImages[0];
  const collagePhotos = studentImages.slice(1, 5);

  return (
    <section
      aria-labelledby="student-visit-heading"
      className="relative -mt-6 z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl bg-white p-6 sm:p-8 lg:p-10 shadow-card-hover border border-purple-100">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Priority Content */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-v2v-soft px-3.5 py-1.5 text-xs font-bold text-v2v-primary">
              <GraduationCap className="h-4 w-4" />
              Featured Priority • Student Visits
            </div>

            <h2
              id="student-visit-heading"
              className="text-3xl sm:text-4xl font-extrabold text-v2v-text tracking-tight leading-tight"
            >
              Empowering Future Innovators Through Live Industrial Visits
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Academic exposure, practical demonstrations, and real-world industry
              interaction. Students experience hands-on sensing, field workflows,
              and technology-driven agricultural systems directly with our team.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex items-center gap-2.5 rounded-2xl bg-v2v-bg px-4 py-2.5 border border-purple-100">
                <Camera className="h-5 w-5 text-v2v-primary" />
                <div>
                  <span className="block text-lg font-extrabold text-v2v-text leading-none">
                    {totalStudentCount}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Student Visit Photos
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-v2v-bg px-4 py-2.5 border border-purple-100">
                <Sparkles className="h-5 w-5 text-v2v-accent" />
                <div>
                  <span className="block text-lg font-extrabold text-v2v-text leading-none">
                    100%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Practical Exposure
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/collections/students"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-v2v-deep to-v2v-primary hover:opacity-95 px-6 py-3 text-sm font-bold text-white shadow-md transition-opacity"
              >
                Explore Student Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/collections/students#reviews"
                className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-v2v-bg hover:bg-v2v-soft px-5 py-3 text-sm font-bold text-v2v-primary transition-colors"
              >
                Read All 30 Student Reviews
              </Link>
            </div>
          </div>

          {/* Right: Large Lead Photo + Combined Collage */}
          <div className="lg:col-span-7">
            {leadPhoto ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Link
                  href="/collections/students"
                  className="col-span-2 sm:col-span-4 group relative rounded-2xl overflow-hidden aspect-[16/9] bg-v2v-deep shadow-card"
                >
                  <img
                    src={leadPhoto.thumbnailUrl}
                    alt={leadPhoto.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-v2v-deep/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                    <span className="text-sm font-bold">{leadPhoto.title}</span>
                    <span className="rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold">
                      View All {totalStudentCount} Photos
                    </span>
                  </div>
                </Link>

                {collagePhotos.map((img) => (
                  <Link
                    key={img.id}
                    href="/collections/students"
                    className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-v2v-soft shadow-sm"
                  >
                    <img
                      src={img.thumbnailUrl}
                      alt={img.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-v2v-bg p-12 text-center text-sm text-slate-500">
                Add student visit photographs to the students folder to display them here.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
