import Link from "next/link";
import {
  ArrowRight,
  Award,
  Compass,
  Cpu,
  GraduationCap,
  Handshake,
  Sprout,
  Target,
} from "lucide-react";
import { getImageManifestSync } from "@/lib/manifest";
import { getAllReviewsSummary, getReviewsForCategory } from "@/lib/testimonials";
import { AboutTestimonialHero } from "@/components/v2v/AboutTestimonialHero";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const manifest = getImageManifestSync(process.cwd());
  const reviews = getAllReviewsSummary();

  const highlights = [
    getReviewsForCategory("students")[0],
    getReviewsForCategory("farmers")[0],
    getReviewsForCategory("bulk-buyers")[0],
    getReviewsForCategory("msme")[0],
    getReviewsForCategory("customers")[0],
  ].filter(Boolean);

  const pillars = [
    {
      title: "Student Industrial Exposure",
      description:
        "Hosting academic cohorts for live demonstrations, sensor walkthroughs, and applied technology discussions.",
      icon: <GraduationCap className="h-6 w-6 text-v2v-primary" />,
    },
    {
      title: "Farmer Field Enablement",
      description:
        "Equipping agricultural communities with soil moisture, weather, pest alerts, and transparent market access.",
      icon: <Sprout className="h-6 w-6 text-v2v-primary" />,
    },
    {
      title: "Bulk Buyer & MSME Supply",
      description:
        "Connecting verified farm-gate harvests with commercial bulk buyers and agro-processing MSMEs.",
      icon: <Handshake className="h-6 w-6 text-v2v-primary" />,
    },
    {
      title: "Technology-Driven Value",
      description:
        "Turning real-time field data and structured logistics into measurable value across every stakeholder touchpoint.",
      icon: <Cpu className="h-6 w-6 text-v2v-primary" />,
    },
  ];

  return (
    <div className="min-h-screen bg-v2v-bg">
      {/* Bold Diagonal Editorial Testimonial & About Hero */}
      <AboutTestimonialHero highlights={highlights} />

      {/* Vision, Mission & Engagement Overview */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white p-7 shadow-card border border-purple-100 space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-v2v-soft">
              <Compass className="h-5 w-5 text-v2v-primary" />
            </div>
            <h2 className="text-xl font-extrabold text-v2v-text">Our Vision</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To build a transparent, technology-enabled ecosystem where
              agricultural innovation, academic learning, and commercial supply
              chains create shared value from field to end customer.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-card border border-purple-100 space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-v2v-soft">
              <Target className="h-5 w-5 text-v2v-primary" />
            </div>
            <h2 className="text-xl font-extrabold text-v2v-text">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To empower students through practical industrial exposure, equip
              farmers with actionable field intelligence, and streamline quality-graded
              procurement for bulk buyers, MSMEs, and households.
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-extrabold text-v2v-text mb-6">
            Educational &amp; Industry Engagement Activities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl bg-white p-6 shadow-card border border-purple-100 flex items-start gap-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-v2v-soft shrink-0">
                  {p.icon}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-v2v-text">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-card border border-purple-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Award className="h-8 w-8 text-v2v-primary shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-extrabold text-v2v-text">
                {manifest.totalImages} Original Engagement Photographs &amp;{" "}
                {reviews.total} Evidence-Linked Reviews
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore our student industrial visits or browse all five
                stakeholder collections.
              </p>
            </div>
          </div>

          <Link
            href="/collections/students"
            className="inline-flex items-center gap-2 rounded-full bg-v2v-primary hover:bg-v2v-primary-hover px-6 py-3 text-sm font-bold text-white shrink-0"
          >
            Explore Student Visits
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
