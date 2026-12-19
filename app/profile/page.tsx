"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Heart, MessageSquare, Settings, User as UserIcon } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ToastContext";
import { StarRating } from "@/components/StarRating";
import { PhotoCard } from "@/components/PhotoCard";
import { formatDate } from "@/lib/utils";
import type { PhotoDTO } from "@/types";

interface UserReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  status: string;
  createdAt: string;
  photo: {
    id: string;
    title: string;
    thumbnailUrl: string;
    averageRating: number;
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"reviews" | "favourites" | "settings">("reviews");
  const [reviews, setReviews] = useState<UserReviewItem[]>([]);
  const [favourites, setFavourites] = useState<PhotoDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!user) return;

    setName(user.name);
    setBio(user.bio ?? "");

    fetch("/api/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setReviews(d.reviews ?? []);
        setFavourites(d.favourites ?? []);
      })
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });
      if (res.ok) {
        await refreshUser();
        showToast("Profile updated", "success");
      } else {
        showToast("Failed to update profile", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/auth/avatar", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (res.ok) {
      await refreshUser();
      showToast("Profile photograph updated", "success");
    } else {
      showToast(data.error ?? "Avatar upload failed", "error");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-royal border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-surface-secondary">
      <div className="bg-navy text-white py-10 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-24 w-24 rounded-full object-cover border-4 border-cyan/40"
              />
            ) : (
              <div className="h-24 w-24 rounded-full bg-royal/30 border-4 border-cyan/40 flex items-center justify-center">
                <UserIcon className="h-10 w-10 text-cyan" />
              </div>
            )}
            <label
              htmlFor="avatar-input"
              className="absolute bottom-0 right-0 rounded-full bg-royal hover:bg-royal-hover p-2 cursor-pointer shadow-md"
              title="Upload profile photograph"
            >
              <Camera className="h-4 w-4 text-white" />
              <input
                id="avatar-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </label>
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                {user.name}
              </h1>
              <span className="rounded-full bg-cyan/20 text-cyan px-2.5 py-0.5 text-xs font-semibold">
                {user.role}
              </span>
            </div>
            <p className="text-sm text-white/75 mt-1">{user.email}</p>
            {user.bio && <p className="text-sm text-white/85 mt-2 max-w-xl">{user.bio}</p>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === "reviews"
                ? "bg-royal text-white shadow-sm"
                : "bg-white text-navy hover:bg-slate-50"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            My Reviews ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("favourites")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === "favourites"
                ? "bg-royal text-white shadow-sm"
                : "bg-white text-navy hover:bg-slate-50"
            }`}
          >
            <Heart className="h-4 w-4" />
            My Favourites ({favourites.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === "settings"
                ? "bg-royal text-white shadow-sm"
                : "bg-white text-navy hover:bg-slate-50"
            }`}
          >
            <Settings className="h-4 w-4" />
            Account Settings
          </button>
        </div>

        {tab === "reviews" && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-card border border-slate-100">
                <p className="text-sm text-slate-600">
                  You haven&apos;t written any reviews yet.
                </p>
                <Link
                  href="/gallery"
                  className="mt-4 inline-block rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Explore Gallery
                </Link>
              </div>
            ) : (
              reviews.map((r) => (
                <Link
                  key={r.id}
                  href={`/photo/${r.photo.id}`}
                  className="flex flex-col sm:flex-row gap-4 rounded-2xl bg-white p-5 shadow-card hover:shadow-card-hover transition-all border border-slate-100"
                >
                  <img
                    src={r.photo.thumbnailUrl}
                    alt={r.photo.title}
                    className="h-24 w-32 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-navy">
                        {r.photo.title}
                      </h3>
                      <span className="text-xs text-slate-400">
                        {formatDate(r.createdAt)} • {r.status}
                      </span>
                    </div>
                    <div className="mt-1">
                      <StarRating rating={r.rating} size="sm" />
                    </div>
                    {r.title && (
                      <p className="mt-2 text-sm font-semibold text-navy">{r.title}</p>
                    )}
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                      {r.comment}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {tab === "favourites" && (
          <div>
            {favourites.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-card border border-slate-100">
                <p className="text-sm text-slate-600">
                  No favourite photographs saved yet.
                </p>
                <Link
                  href="/gallery"
                  className="mt-4 inline-block rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Browse Photos
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favourites.map((p) => (
                  <PhotoCard key={p.id} photo={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "settings" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-navy">
              Edit Profile Details
            </h2>
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the community about your photography interests..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-royal hover:bg-royal-hover px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
