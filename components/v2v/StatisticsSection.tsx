import { Camera, Image as ImageIcon, Layers, MessageSquare } from "lucide-react";

interface StatisticsSectionProps {
  totalImages: number;
  totalCategories: number;
  totalReviews: number;
}

export function StatisticsSection({
  totalImages,
  totalCategories,
  totalReviews,
}: StatisticsSectionProps) {
  const stats = [
    {
      label: "Original Photographs",
      value: totalImages,
      icon: <Camera className="h-5 w-5 text-v2v-primary" />,
    },
    {
      label: "Stakeholder Collections",
      value: totalCategories,
      icon: <Layers className="h-5 w-5 text-v2v-primary" />,
    },
    {
      label: "Unique Reviews",
      value: totalReviews,
      icon: <MessageSquare className="h-5 w-5 text-v2v-primary" />,
    },
    {
      label: "Photographic Evidence",
      value: totalReviews,
      icon: <ImageIcon className="h-5 w-5 text-v2v-primary" />,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-white p-5 shadow-card border border-purple-100 flex items-center gap-4"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-v2v-soft shrink-0">
              {s.icon}
            </div>
            <div>
              <p className="text-2xl font-extrabold text-v2v-text leading-none">
                {s.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
