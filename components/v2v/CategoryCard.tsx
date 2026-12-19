import Link from "next/link";
import { ArrowRight, Image as ImageIcon } from "lucide-react";

interface CategoryCardProps {
  title: string;
  description: string;
  count: number;
  reviewCount?: number;
  route: string;
  coverUrl?: string;
  featured?: boolean;
}

export function CategoryCard({
  title,
  description,
  count,
  reviewCount,
  route,
  coverUrl,
  featured = false,
}: CategoryCardProps) {
  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 border ${
        featured ? "border-v2v-primary/40 ring-2 ring-v2v-primary/10" : "border-purple-100"
      }`}
    >
      <div>
        <div className="relative aspect-[16/10] bg-v2v-deep overflow-hidden">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-purple-200">
              <ImageIcon className="h-10 w-10" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-v2v-deep/75 via-transparent to-transparent" />
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 text-v2v-deep px-3 py-1 text-xs font-bold shadow-sm">
              {count} Photos
            </span>
            {reviewCount !== undefined && (
              <span className="rounded-full bg-v2v-primary text-white px-3 py-1 text-xs font-bold shadow-sm">
                {reviewCount} Reviews
              </span>
            )}
          </div>
        </div>

        <div className="p-5">
          <h3 className="text-lg font-extrabold text-v2v-text group-hover:text-v2v-primary transition-colors">
            {title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <Link
          href={route}
          className="inline-flex items-center gap-1.5 rounded-full bg-v2v-soft hover:bg-v2v-primary text-v2v-primary hover:text-white px-4 py-2 text-xs font-bold transition-colors"
        >
          Explore Collection
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
