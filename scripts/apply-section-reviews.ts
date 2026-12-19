import bcrypt from "bcryptjs";
import { indexWorkspacePhotos } from "../lib/indexer";
import { recalculatePhotoRating } from "../lib/photo-helpers";
import { prisma } from "../lib/prisma";

const SECTION_REVIEWS = [
  {
    folder: "farmer review",
    reviewerName: "Farmer Section",
    reviewerEmail: "farmer.section@v2vagx.local",
    title: "Farmer Section – Predictable Crop Management & Transparent Rates",
    comment:
      "With V2V-AGX, we no longer rely on guesswork in the field. From real-time soil moisture, weather, and pest alerts on our phones—even without internet—to scheduled maintenance visits and clear weekly yield and revenue forecasts, managing our crops has become far more predictable. We get timely advisory from surveyors and direct market access to sell our harvest at fair, transparent rates.",
    rating: 5,
  },
  {
    folder: "bulk buyer",
    reviewerName: "Bulk Buyer Section",
    reviewerEmail: "bulkbuyer.section@v2vagx.local",
    title: "Bulk Buyer Section – Effortless Large-Scale Procurement",
    comment:
      "V2V-AGX has streamlined our large-scale agricultural procurement from start to finish. We can place custom weekly bulk requests with zero arbitrary limits, get immediate confirmation on available stock, quality grades, and pricing, and track every shipment through to delivery. Having downloadable procurement reports and transparent order histories makes our supply planning effortless.",
    rating: 5,
  },
  {
    folder: "msme",
    reviewerName: "MSME Section",
    reviewerEmail: "msme.section@v2vagx.local",
    title: "MSME Section – Reliable Quality-Graded Raw Produce",
    comment:
      "Sourcing consistent, quality-graded raw produce for our processing unit used to be our biggest bottleneck. Through the V2V-AGX MSME portal, we submit weekly crop requirements, receive verified quality and rate confirmations before payment, and rely on timely doorstep dispatch. It gives our business reliable raw material continuity and clean digital records for every transaction.",
    rating: 5,
  },
  {
    folder: "customer reveiw",
    reviewerName: "Customer Section",
    reviewerEmail: "customer.section@v2vagx.local",
    title: "Customer Section – Simple, Transparent & Farm-Direct",
    comment:
      "Ordering fresh, farm-direct produce through V2V-AGX is simple, transparent, and reliable. The bi-weekly ordering system ensures fair access to fresh harvests with clear pricing, easy checkout, and dependable 2-to-3-day doorstep delivery. Knowing our food comes directly from monitored, well-maintained farms gives our family complete peace of mind.",
    rating: 5,
  },
  {
    folder: "delivery partner",
    reviewerName: "Delivery Partner Section",
    reviewerEmail: "delivery.section@v2vagx.local",
    title: "Delivery Partner Section – Structured Farm-to-Door Logistics",
    comment:
      "V2V-AGX brings clear structure and accountability to every stage of farm-to-door logistics. Whether it’s supervisors assigning bulk and MSME requests, package teams sorting orders into exact crate and bag sizes, or delivery staff following clear route plans with live status updates, everyone knows their exact task—and role-based work reports ensure fair, transparent payouts.",
    rating: 5,
  },
];

async function main() {
  console.log("1. Syncing workspace photos (adding new, pruning removed)...");
  const indexResult = await indexWorkspacePhotos(process.cwd());
  console.log("Sync result:", indexResult);

  console.log("2. Applying V2V-AGX section reviews...");
  const passwordHash = await bcrypt.hash("V2VAgxReviewer@2026", 10);

  let reviewsCreatedOrUpdated = 0;

  for (const item of SECTION_REVIEWS) {
    const reviewer = await prisma.user.upsert({
      where: { email: item.reviewerEmail },
      update: { name: item.reviewerName },
      create: {
        name: item.reviewerName,
        email: item.reviewerEmail,
        passwordHash,
        role: "USER",
        bio: `Verified ${item.reviewerName} contributor for V2V-AGX.`,
      },
    });

    const photos = await prisma.photo.findMany({
      where: {
        sourceFolder: item.folder,
        isActive: true,
        isDuplicate: false,
      },
      select: { id: true },
    });

    for (const photo of photos) {
      await prisma.review.upsert({
        where: {
          photoId_userId: { photoId: photo.id, userId: reviewer.id },
        },
        update: {
          rating: item.rating,
          title: item.title,
          comment: item.comment,
          status: "APPROVED",
        },
        create: {
          photoId: photo.id,
          userId: reviewer.id,
          rating: item.rating,
          title: item.title,
          comment: item.comment,
          status: "APPROVED",
        },
      });
      await recalculatePhotoRating(photo.id);
      reviewsCreatedOrUpdated++;
    }

    console.log(`- ${item.reviewerName}: applied to ${photos.length} photo(s) in "${item.folder}"`);
  }

  console.log(`Done! Total photo reviews synced: ${reviewsCreatedOrUpdated}`);
}

main()
  .catch((err) => {
    console.error("Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
