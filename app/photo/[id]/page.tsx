"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  Eye,
  Heart,
  Maximize2,
  MessageSquare,
  Share2,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ToastContext";
import { StarRating } from "@/components/StarRating";
import { PhotoCard } from "@/components/PhotoCard";
import { LightboxModal } from "@/components/LightboxModal";
import { formatBytes, formatDate } from "@/lib/utils";
import type { PhotoDTO, ReviewDTO } from "@/types";

interface PhotoDetailData extends PhotoDTO {
  reviews: ReviewDTO[];
}

export default function PhotoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [photo, setPhoto] = useState<PhotoDetailData | null>(null);
  const [distribution, setDistribution] = useState<Record<number, number>>({
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  });
  const [isFavourited, setIsFavourited] = useState(false);
  const [userReview, setUserReview] = useState<ReviewDTO | null>(null);
  const [relatedPhotos, setRelatedPhotos] = useState<PhotoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviewSort, setReviewSort] = useState("helpful");

  const loadPhoto = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/photos/${id}`, { cache: "no-store" });
      if (!res.ok) {
        setPhoto(null);
        return;
      }
      const data = await res.json();
      setPhoto(data.photo);
      setDistribution(data.ratingDistribution);
      setIsFavourited(Boolean(data.isFavourited));
      setUserReview(data.userReview ?? null);
      setRelatedPhotos(data.relatedPhotos ?? []);
      if (data.userReview) {
        setRating(data.userReview.rating);
        setReviewTitle(data.userReview.title ?? "");
        setComment(data.userReview.comment);
      }
    } catch {
      setPhoto(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPhoto();
  }, [loadPhoto]);

  const reloadReviews = async (sortValue: string) => {
    setReviewSort(sortValue);
    const res = await fetch(`/api/photos/${id}/reviews?sort=${sortValue}`);
    if (res.ok) {
      const data = await res.json();
      setPhoto((prev) => (prev ? { ...prev, reviews: data.reviews } : prev));
    }
  };

  const handleToggleFavourite = async () => {
    if (!user) {
      showToast("Please sign in to save favourites.", "info");
      return;
    }
    const res = await fetch(`/api/photos/${id}/favourite`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsFavourited(data.favourited);
      showToast(
        data.favourited ? "Saved to favourites" : "Removed from favourites",
        "success"
      );
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: photo?.title ?? "PhotoReview", url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    showToast("Link copied to clipboard", "success");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Please sign in to submit a review.", "info");
      return;
    }
    setSubmitting(true);
    try {
      const isUpdate = Boolean(userReview && editing);
      const endpoint = isUpdate
        ? `/api/reviews/${userReview!.id}`
        : `/api/photos/${id}/reviews`;
      const method = isUpdate ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title: reviewTitle, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Failed to save review", "error");
        return;
      }

      showToast(
        isUpdate ? "Your review has been updated." : "Review submitted!",
        "success"
      );
      setEditing(false);
      await loadPhoto();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!userReview) return;
    if (!confirm("Delete your review for this photograph?")) return;
    const res = await fetch(`/api/reviews/${userReview.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Review deleted", "success");
      setUserReview(null);
      setRating(5);
      setReviewTitle("");
      setComment("");
      setEditing(false);
      await loadPhoto();
    } else {
      showToast("Failed to delete review", "error");
    }
  };

  const handleHelpfulVote = async (reviewId: string) => {
    if (!user) {
      showToast("Please sign in to vote helpful reviews.", "info");
      return;
    }
    const res = await fetch(`/api/reviews/${reviewId}/helpful`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setPhoto((prev) =>
        prev
          ? {
              ...prev,
              reviews: prev.reviews.map((r) =>
                r.id === reviewId
                  ? {
                      ...r,
                      helpfulCount: data.helpfulCount,
                      hasVotedHelpful: data.voted,
                    }
                  : r
              ),
            }
          : prev
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-royal border-t-transparent" />
      </div>
    );
  }

  if (!photo) {
    return (
      <div className="min-h-screen bg-surface-secondary flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-navy">
          Photograph not found
        </h1>
        <Link
          href="/gallery"
          className="mt-4 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Gallery
        </Link>
      </div>
    );
  }

  const totalReviews = photo.reviews.length;

  return (
    <div className="min-h-screen bg-surface-secondary py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-royal mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Gallery
        </Link>

        {/* Main Photo & Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <div className="relative rounded-2xl bg-navy overflow-hidden shadow-card-hover group">
              <img
                src={photo.originalUrl}
                alt={photo.title}
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen viewer"
                className="absolute top-4 right-4 rounded-xl bg-navy/80 hover:bg-navy text-white px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur border border-white/15"
              >
                <Maximize2 className="h-4 w-4" />
                Full Screen
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-4">
              {photo.category && (
                <Link
                  href={`/gallery?category=${photo.category.slug}`}
                  className="inline-block rounded-full bg-royal-light text-royal px-3 py-1 text-xs font-semibold"
                >
                  {photo.category.name}
                </Link>
              )}

              <h1 className="font-display text-2xl font-bold text-navy leading-snug">
                {photo.title}
              </h1>

              {photo.description && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  {photo.description}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <div className="flex items-center gap-1.5">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="font-display text-xl font-bold text-navy">
                    {photo.reviewCount > 0 ? photo.averageRating.toFixed(1) : "—"}
                  </span>
                </div>
                <span className="text-sm text-slate-500">
                  ({photo.reviewCount}{" "}
                  {photo.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-royal" />
                  <span>{formatDate(photo.createdAt)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-royal" />
                  <span>{photo.viewCount} views</span>
                </div>
                <div>
                  <span className="font-medium text-navy">Dimensions:</span>{" "}
                  {photo.width}×{photo.height}
                </div>
                <div>
                  <span className="font-medium text-navy">Size:</span>{" "}
                  {formatBytes(photo.fileSize)}
                </div>
              </div>

              {photo.collections && photo.collections.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Collections
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {photo.collections.map(({ collection }) => (
                      <Link
                        key={collection.id}
                        href={`/gallery?collection=${collection.slug}`}
                        className="rounded-lg bg-surface-secondary hover:bg-slate-200 px-2.5 py-1 text-xs font-medium text-navy transition-colors"
                      >
                        {collection.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleToggleFavourite}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
                    isFavourited
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-white border-slate-200 text-navy hover:bg-slate-50"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavourited ? "fill-rose-500" : ""}`}
                  />
                  {isFavourited ? "Saved" : "Favourite"}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-semibold text-navy transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
              <h2 className="font-display text-base font-bold text-navy mb-4">
                Rating Distribution
              </h2>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = distribution[star] ?? 0;
                  const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2.5 text-xs">
                      <span className="w-8 font-medium text-navy">{star} ★</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-500">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
              <h2 className="font-display text-xl font-bold text-navy mb-2">
                {userReview && !editing
                  ? "Your Review"
                  : editing
                  ? "Edit Your Review"
                  : "Write a Review"}
              </h2>

              {!user ? (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-slate-600">
                    Sign in to rate this photograph and share your review.
                  </p>
                  <Link
                    href="/login"
                    className="inline-block rounded-xl bg-royal hover:bg-royal-hover px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : userReview && !editing ? (
                <div className="space-y-3 pt-2">
                  <StarRating rating={userReview.rating} size="md" />
                  {userReview.title && (
                    <h3 className="font-semibold text-navy">{userReview.title}</h3>
                  )}
                  <p className="text-sm text-slate-600 whitespace-pre-line">
                    {userReview.comment}
                  </p>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-royal-light text-royal px-3 py-1.5 text-xs font-semibold hover:bg-royal/20"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Review
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteReview}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 text-rose-600 px-3 py-1.5 text-xs font-semibold hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Your Rating
                    </label>
                    <StarRating
                      rating={rating}
                      size="lg"
                      interactive
                      onChange={setRating}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-title"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Headline (optional)
                    </label>
                    <input
                      id="review-title"
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Summarize your impression"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-royal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Your Review
                    </label>
                    <textarea
                      id="review-comment"
                      rows={4}
                      required
                      minLength={5}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share details on composition, clarity, lighting, or subject..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-royal focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-royal hover:bg-royal-hover px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {submitting
                        ? "Saving..."
                        : editing
                        ? "Update Review"
                        : "Submit Review"}
                    </button>
                    {editing && (
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-royal" />
                  Community Reviews ({totalReviews})
                </h2>
                <select
                  value={reviewSort}
                  onChange={(e) => reloadReviews(e.target.value)}
                  aria-label="Sort reviews"
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium bg-white"
                >
                  <option value="helpful">Most Helpful</option>
                  <option value="newest">Newest First</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </select>
              </div>

              {photo.reviews.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No reviews yet. Be the first to review this photograph!
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {photo.reviews.map((rev) => (
                    <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          {rev.user.avatarUrl ? (
                            <img
                              src={rev.user.avatarUrl}
                              alt={rev.user.name}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold">
                              {rev.user.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-navy">
                              {rev.user.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {formatDate(rev.createdAt)}
                            </p>
                          </div>
                        </div>
                        <StarRating rating={rev.rating} size="sm" />
                      </div>

                      {rev.title && (
                        <h3 className="mt-2.5 text-sm font-semibold text-navy">
                          {rev.title}
                        </h3>
                      )}
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {rev.comment}
                      </p>

                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => handleHelpfulVote(rev.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium border transition-colors ${
                            rev.hasVotedHelpful
                              ? "bg-royal-light border-royal/30 text-royal"
                              : "bg-surface-secondary border-transparent text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          Helpful ({rev.helpfulCount})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Photographs */}
        {relatedPhotos.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold text-navy mb-6">
              Related Photographs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPhotos.map((p) => (
                <PhotoCard key={p.id} photo={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxOpen && (
        <LightboxModal photo={photo} onClose={() => setLightboxOpen(false)} />
      )}
    </div>
  );
}
