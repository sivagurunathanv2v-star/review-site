import fs from "node:fs";
import path from "node:path";
import { getImageManifestSync } from "../lib/manifest";
import type { ManifestImage, StakeholderSlug } from "../types/v2v";

export interface EvidenceReviewEntry {
  id: string;
  category: StakeholderSlug;
  title: string;
  review: string;
  reviewer: string | null;
  rating: number | null;
  evidenceImageId: string;
  evidenceImage: string;
  evidenceThumbnail: string;
  evidenceSourcePath: string;
  evidenceLabel: string;
  evidenceReused: boolean;
  verificationStatus: "sample_pending_approval" | "approved";
}

const STUDENT_ITEMS: { title: string; review: string }[] = [
  {
    title: "Overall Educational Experience",
    review:
      "The industrial visit offered a well-structured educational experience that connected classroom engineering and agricultural concepts with live operational practices.",
  },
  {
    title: "Practical Technology Exposure",
    review:
      "Observing deployed sensors, field monitoring hardware, and software dashboards gave our cohort practical exposure to how technology functions outside laboratory settings.",
  },
  {
    title: "Industry-Oriented Learning",
    review:
      "Discussions with the engineering and operations team highlighted how industry-oriented workflows prioritize reliability, maintainability, and measurable field outcomes.",
  },
  {
    title: "Live Demonstrations",
    review:
      "Live system demonstrations walked us through real-time data capture, alert generation, and field-level decision support step by step.",
  },
  {
    title: "Innovation and Creativity",
    review:
      "Seeing creative solutions designed for low-connectivity rural environments demonstrated how purposeful innovation solves everyday operational constraints.",
  },
  {
    title: "Real-World Applications",
    review:
      "Tracing how theoretical data models translate into real-world agricultural advisories made complex technical topics immediately tangible.",
  },
  {
    title: "Interactive Learning",
    review:
      "Interactive Q&A sessions encouraged students to ask detailed technical questions and examine hardware components firsthand.",
  },
  {
    title: "Technical Knowledge Improvement",
    review:
      "The visit deepened our technical understanding of integrated hardware-software architectures, telemetry pipelines, and user-centered interfaces.",
  },
  {
    title: "Career Awareness",
    review:
      "Exploring diverse roles across hardware engineering, data analytics, and field operations broadened our awareness of technology career pathways.",
  },
  {
    title: "Entrepreneurship Awareness",
    review:
      "Learning how V2V Tech bridges farm production and market demand offered valuable perspective on building technology-driven ventures.",
  },
  {
    title: "Industry Expectations",
    review:
      "Engineers shared clear insights into industry expectations around code quality, field testing rigor, and cross-functional teamwork.",
  },
  {
    title: "Problem-Solving Exposure",
    review:
      "Case examples of overcoming field calibration and logistics challenges showed structured problem-solving in action.",
  },
  {
    title: "Technology Demonstrations",
    review:
      "Hands-on technology demonstrations illustrated how automated alerts and structured reporting simplify complex agricultural workflows.",
  },
  {
    title: "Practical Implementation",
    review:
      "Seeing practical implementation details—from enclosure durability to mobile synchronization—bridged the gap between prototypes and production systems.",
  },
  {
    title: "Team-Based Learning",
    review:
      "Collaborative group observations during the walkthrough reinforced how multidisciplinary teams coordinate to deliver cohesive products.",
  },
  {
    title: "Knowledge Sharing",
    review:
      "Open knowledge sharing by domain specialists made complex supply-chain and agritech workflows accessible to visiting students.",
  },
  {
    title: "Professional Development",
    review:
      "Observing workplace communication, documentation habits, and project reviews contributed meaningfully to our professional readiness.",
  },
  {
    title: "Exposure to Emerging Technologies",
    review:
      "Exposure to emerging IoT sensing, predictive forecasting, and digital traceability tools sparked fresh ideas for academic capstone projects.",
  },
  {
    title: "Hands-On Experience",
    review:
      "Guided hands-on interaction with demonstration kits allowed students to test workflows and observe system responses directly.",
  },
  {
    title: "Academic Enrichment",
    review:
      "The structured session enriched our academic curriculum with concrete examples of applied systems engineering and field validation.",
  },
  {
    title: "Learning Beyond Classrooms",
    review:
      "Stepping outside lecture halls into an active technology environment showed how continuous iteration shapes dependable products.",
  },
  {
    title: "Industrial Understanding",
    review:
      "Understanding how procurement, quality grading, and dispatch link together gave us a clear picture of industrial operations.",
  },
  {
    title: "Innovation Ecosystem Exposure",
    review:
      "The visit highlighted how technology providers, farmers, MSMEs, and buyers collaborate within an integrated innovation ecosystem.",
  },
  {
    title: "Technical Confidence",
    review:
      "Engaging directly with practitioners and seeing familiar concepts applied at scale boosted our confidence in tackling real engineering tasks.",
  },
  {
    title: "Interactive Sessions",
    review:
      "Well-paced interactive sessions kept every participant engaged and allowed deeper exploration of system design trade-offs.",
  },
  {
    title: "Real-Time Application Awareness",
    review:
      "Observing real-time telemetry and live status tracking clarified how timely data supports faster operational decisions.",
  },
  {
    title: "Research and Development Awareness",
    review:
      "Insights into ongoing R&D iterations showed how user feedback continuously informs sensor accuracy and software usability.",
  },
  {
    title: "Professional Networking",
    review:
      "Connecting with engineers and program coordinators during the visit created valuable mentorship and learning touchpoints.",
  },
  {
    title: "Skill Development",
    review:
      "The visit emphasized practical analytical, communication, and systems-thinking skills essential for modern technology careers.",
  },
  {
    title: "Overall Student Visit Experience",
    review:
      "Overall, the student visit delivered an inspiring, well-organized blend of technical depth, live demonstrations, and industry perspective.",
  },
];

const FARMER_ITEMS: { title: string; review: string }[] = [
  {
    title: "Agricultural Technology Awareness",
    review:
      "Field interactions introduced practical digital tools for monitoring soil moisture, weather patterns, and crop health directly from mobile devices.",
  },
  {
    title: "Practical Agricultural Demonstrations",
    review:
      "On-site agricultural demonstrations showed step-by-step how sensor readings and scheduled maintenance checks support healthier crop cycles.",
  },
  {
    title: "Understanding Innovative Solutions",
    review:
      "Clear walkthroughs helped explain how offline-capable alerts and weekly yield forecasts reduce guesswork in day-to-day farm planning.",
  },
  {
    title: "Technology for Farming Improvement",
    review:
      "Seeing how timely surveyor advisories pair with field telemetry highlighted practical ways technology improves irrigation and pest control.",
  },
  {
    title: "Knowledge Sharing and Interaction",
    review:
      "Two-way discussions allowed growers to share seasonal field challenges while learning structured approaches to harvest grading.",
  },
  {
    title: "Agricultural Problem-Solving",
    review:
      "Collaborative sessions focused on solving real bottlenecks around weather variability, input timing, and transparent market access.",
  },
  {
    title: "Overall Farmer Engagement Experience",
    review:
      "The engagement session provided accessible, trustworthy guidance aimed at supporting predictable yields and fair, transparent harvest rates.",
  },
];

const BULK_BUYER_ITEMS: { title: string; review: string }[] = [
  {
    title: "Consistent Product Quality Verification",
    review:
      "Standardized quality grading prior to dispatch ensures bulk consignments arrive aligned with commercial specifications.",
  },
  {
    title: "Streamlined Weekly Bulk Procurement",
    review:
      "Custom weekly bulk requests with flexible quantities simplify large-scale agricultural sourcing without rigid order caps.",
  },
  {
    title: "Supply Chain Visibility",
    review:
      "End-to-end shipment tracking from farm aggregation to warehouse arrival gives procurement teams clear supply chain visibility.",
  },
  {
    title: "Dependable Fulfillment Reliability",
    review:
      "Scheduled dispatch windows and proactive status updates help commercial buyers maintain uninterrupted inventory.",
  },
  {
    title: "Operational Business Efficiency",
    review:
      "Consolidated order confirmations and downloadable procurement reports reduce manual reconciliation across finance and receiving.",
  },
  {
    title: "Long-Term Commercial Partnerships",
    review:
      "Direct coordination with structured farm clusters builds a transparent foundation for recurring commercial partnerships.",
  },
  {
    title: "Real-Time Product Availability",
    review:
      "Immediate confirmation of available harvest stock prevents last-minute sourcing gaps during peak demand weeks.",
  },
  {
    title: "Structured Order Management",
    review:
      "Centralized order histories and itemized grade summaries make multi-lot procurement management straightforward.",
  },
  {
    title: "Rigorous Quality Assurance",
    review:
      "Pre-dispatch inspection checkpoints minimize transit rejections and maintain uniform crate standards.",
  },
  {
    title: "Responsive Business Communication",
    review:
      "Clear pre-dispatch communication keeps buyers informed whenever harvest schedules or lot allocations shift.",
  },
  {
    title: "Transparent Rate Confirmations",
    review:
      "Upfront pricing confirmations prior to shipment enable accurate landed-cost planning for wholesale operations.",
  },
  {
    title: "Uniform Crate and Lot Packing",
    review:
      "Produce arrives sorted into uniform crate sizes with clear batch tags for faster receiving-bay intake.",
  },
  {
    title: "Reduced Transit Spoilage",
    review:
      "Shorter farm-to-depot turnaround times help preserve freshness and reduce spoilage across perishable categories.",
  },
  {
    title: "Scalable Peak-Season Sourcing",
    review:
      "Procurement capacity scales smoothly during high-volume weeks with clear confirmation on fulfillment timelines.",
  },
  {
    title: "Clean Digital Audit Trail",
    review:
      "Every confirmed bulk order generates organized digital documentation from quote approval through delivery sign-off.",
  },
  {
    title: "Accurate Weight Reconciliation",
    review:
      "Dispatched weights align closely with receiving scale checks, reducing weight-discrepancy claims.",
  },
  {
    title: "Multi-Depot Allocation Support",
    review:
      "Weekly bulk allocations can be split cleanly across regional depots with separate delivery confirmations.",
  },
  {
    title: "Direct Farm-Gate Traceability",
    review:
      "Lot-level origin metadata gives downstream retail partners clear visibility into harvest windows and sourcing.",
  },
  {
    title: "Fast Weekly Reordering",
    review:
      "Repeating core procurement baskets takes minimal effort while allowing line-item adjustments for seasonal crops.",
  },
  {
    title: "Predictable Delivery Lead Times",
    review:
      "Consistent confirmation and dispatch schedules allow merchandising teams to plan weekly promotions reliably.",
  },
  {
    title: "Export-Ready Packing Discipline",
    review:
      "High-specification consignments follow exact weight and labeling instructions with dependable consistency.",
  },
  {
    title: "Historical Spend Clarity",
    review:
      "Accessible historical volume and rate records support data-backed annual supply planning.",
  },
  {
    title: "Constructive On-Site Buyer Reviews",
    review:
      "In-person walkthroughs of grading and dispatch workflows reinforce confidence in commercial procurement standards.",
  },
];

const CUSTOMER_ITEMS: { title: string; review: string }[] = [
  {
    title: "Simple Farm-Direct Ordering Experience",
    review:
      "Ordering fresh produce through the bi-weekly portal feels straightforward, with clear pricing and an uncluttered checkout.",
  },
  {
    title: "Consistent Product Freshness",
    review:
      "Vegetables and greens arrive crisp and clean, maintaining freshness longer in household storage.",
  },
  {
    title: "Dependable Doorstep Service Quality",
    review:
      "Deliveries arrive reliably within the promised 2-to-3-day window with neat, careful handling.",
  },
  {
    title: "Clear Order Communication",
    review:
      "Timely status updates keep households informed from order confirmation through doorstep arrival.",
  },
  {
    title: "Transparent Product Information",
    review:
      "Clear harvest context and pricing details before checkout help families make informed weekly choices.",
  },
  {
    title: "Steady Delivery Reliability",
    review:
      "Across recurring bi-weekly cycles, order fulfillment remains consistent without unexpected substitutions.",
  },
  {
    title: "Ease of Portal Interaction",
    review:
      "Browsing available seasonal harvests and confirming quantities takes only a few minutes on mobile or desktop.",
  },
  {
    title: "Responsive Customer Support",
    review:
      "Questions regarding delivery timing or order adjustments are handled politely and promptly.",
  },
  {
    title: "Hygienic Protective Packaging",
    review:
      "Items are separated thoughtfully into breathable bags and sturdy crates so delicate produce stays intact.",
  },
  {
    title: "Accurate Weights and Quantities",
    review:
      "Delivered weights and bunch counts match the digital order summary reliably.",
  },
  {
    title: "Confidence in Monitored Farms",
    review:
      "Knowing produce originates from monitored, well-maintained farms provides peace of mind for family meals.",
  },
  {
    title: "Fair Bi-Weekly Access",
    review:
      "Structured ordering windows ensure fair household access to fresh seasonal harvests at transparent rates.",
  },
  {
    title: "Zero Surprise Surcharges",
    review:
      "Upfront pricing with no hidden fees makes weekly household grocery budgeting predictable.",
  },
  {
    title: "Seasonal Harvest Variety",
    review:
      "Regular access to fresh seasonal produce adds welcome variety to everyday home cooking.",
  },
  {
    title: "Courteous Delivery Coordination",
    review:
      "Delivery personnel coordinate arrival cleanly and hand over packages with care.",
  },
  {
    title: "Minimal Packaging Waste",
    review:
      "Thoughtful, minimal packing keeps produce protected without unnecessary single-use plastic clutter.",
  },
  {
    title: "Noticeable Flavor and Aroma",
    review:
      "Shorter farm-to-home transit preserves natural flavor and aroma compared to long-stored retail produce.",
  },
  {
    title: "Supporting Direct Farmer Value",
    review:
      "Transparent farm-direct sourcing lets households support growers while receiving dependable quality.",
  },
  {
    title: "Consistent Multi-Cycle Quality",
    review:
      "Quality standards remain steady across consecutive orders rather than fluctuating week to week.",
  },
  {
    title: "Overall Customer Engagement",
    review:
      "Overall, the combination of clear communication, freshness, and reliable doorstep delivery creates a trustworthy experience.",
  },
];

const MSME_ITEMS: { title: string; review: string }[] = [
  {
    title: "Industrial Innovation in Raw Sourcing",
    review:
      "Digital crop requirement submissions modernize how small processing units source consistent, quality-graded raw produce.",
  },
  {
    title: "Supporting MSME Business Development",
    review:
      "Reliable raw-material continuity enables micro and small enterprises to fulfill downstream orders and grow steadily.",
  },
  {
    title: "Practical Technology Adoption",
    review:
      "Using a unified portal for grade confirmations and digital records lowers the barrier to technology adoption for MSMEs.",
  },
  {
    title: "Operational Improvement in Intake",
    review:
      "Pre-verified quality grades reduce manual sorting bottlenecks at the processing facility intake bay.",
  },
  {
    title: "Alignment With Manufacturing Needs",
    review:
      "Lot sizes tailored to MSME storage capacities match small-batch manufacturing schedules without overstocking.",
  },
  {
    title: "Collaborative Enterprise Engagement",
    review:
      "Direct engagement with the V2V Tech team helps align moisture, size, and grading specs with processing requirements.",
  },
  {
    title: "Higher Processing Productivity",
    review:
      "Timely doorstep dispatch keeps processing equipment running smoothly with fewer idle production shifts.",
  },
  {
    title: "New Market Business Opportunities",
    review:
      "Predictable input costs and verified sourcing open opportunities for MSMEs to supply quality-conscious retail buyers.",
  },
  {
    title: "Technical Knowledge Sharing",
    review:
      "Interactive sessions share practical insights on digital traceability, quality benchmarking, and inventory planning.",
  },
  {
    title: "Verified Quality Before Payment",
    review:
      "Confirming crop quality and rate sheets prior to payment reduces procurement risk for small enterprises.",
  },
  {
    title: "Clean Digital Transaction Records",
    review:
      "Organized digital invoices and dispatch logs simplify compliance audits and MSME bookkeeping.",
  },
  {
    title: "Reduced Raw Material Wastage",
    review:
      "Uniformly graded inputs improve finished-product yield per kilogram and lower processing waste.",
  },
  {
    title: "Clear Crate and Batch Labeling",
    review:
      "Incoming crates arrive clearly labeled by variety and grade, speeding up warehouse verification.",
  },
  {
    title: "Faster Working Capital Cycles",
    review:
      "Dependable input delivery helps MSMEs complete buyer orders on time and maintain healthy cash flow.",
  },
  {
    title: "Long-Term Enterprise Resilience",
    review:
      "Stabilizing raw-material supply chains equips MSMEs to focus on value-added innovation and expansion.",
  },
];

function buildCategoryReviews(
  category: StakeholderSlug,
  prefix: string,
  items: { title: string; review: string }[],
  images: ManifestImage[],
  evidenceLabel: string
): EvidenceReviewEntry[] {
  if (images.length === 0) {
    throw new Error(`No images found in manifest for category: ${category}`);
  }

  return items.map((item, idx) => {
    const img = images[idx % images.length];
    const reused = idx >= images.length;
    const num = String(idx + 1).padStart(3, "0");

    return {
      id: `${prefix}-${num}`,
      category,
      title: item.title,
      review: item.review,
      reviewer: null,
      rating: null,
      evidenceImageId: img.id,
      evidenceImage: img.originalUrl,
      evidenceThumbnail: img.thumbnailUrl,
      evidenceSourcePath: `${img.sourceFolder}/${img.filename}`,
      evidenceLabel,
      evidenceReused: reused,
      verificationStatus: "sample_pending_approval",
    };
  });
}

function main() {
  const manifest = getImageManifestSync(process.cwd());

  const byCat = (cat: StakeholderSlug) =>
    manifest.images.filter((img) => img.category === cat);

  const students = buildCategoryReviews(
    "students",
    "STU",
    STUDENT_ITEMS,
    byCat("students"),
    "Student Visit Photograph"
  );
  const farmers = buildCategoryReviews(
    "farmers",
    "FAR",
    FARMER_ITEMS,
    byCat("farmers"),
    "Farmer Engagement Photograph"
  );
  const bulkBuyers = buildCategoryReviews(
    "bulk-buyers",
    "BULK",
    BULK_BUYER_ITEMS,
    byCat("bulk-buyers"),
    "Bulk Buyer Engagement Photograph"
  );
  const customers = buildCategoryReviews(
    "customers",
    "CUST",
    CUSTOMER_ITEMS,
    byCat("customers"),
    "Customer Engagement Photograph"
  );
  const msme = buildCategoryReviews(
    "msme",
    "MSME",
    MSME_ITEMS,
    byCat("msme"),
    "MSME Interaction Photograph"
  );

  const payload = {
    meta: {
      totalReviews:
        students.length +
        farmers.length +
        bulkBuyers.length +
        customers.length +
        msme.length,
      verificationNote:
        "All 95 entries are clearly labeled sample_pending_approval drafts paired with original category-matched engagement photographs. Photographs document the associated engagement/visit and are not presented as verification of unapproved testimonial wording.",
      generatedAt: new Date().toISOString(),
    },
    students,
    farmers,
    bulkBuyers,
    customers,
    msme,
  };

  const outPath = path.join(process.cwd(), "data", "testimonials.json");
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf-8");

  console.log("Generated 95 evidence-linked reviews:", {
    students: students.length,
    farmers: farmers.length,
    bulkBuyers: bulkBuyers.length,
    customers: customers.length,
    msme: msme.length,
    total: payload.meta.totalReviews,
  });
}

main();
