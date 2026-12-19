"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Camera,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FolderSync,
  Layers,
  MessageSquare,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ToastContext";
import { formatBytes, formatDate } from "@/lib/utils";
import type { CategoryDTO, CollectionDTO, PhotoDTO } from "@/types";

interface AdminStats {
  totalPhotos: number;
  totalUsers: number;
  totalReviews: number;
  pendingReviews: number;
  duplicatePhotos: number;
  averageRating: number;
}

interface AdminReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  status: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
  photo: { id: string; title: string; thumbnailUrl: string };
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count: { reviews: number; favourites: number };
}

interface ActivityLog {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  admin: { name: string; email: string };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<
    "overview" | "photos" | "taxonomy" | "reviews" | "users"
  >("overview");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentPhotos, setRecentPhotos] = useState<PhotoDTO[]>([]);
  const [mostViewed, setMostViewed] = useState<PhotoDTO[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [photos, setPhotos] = useState<PhotoDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [collections, setCollections] = useState<CollectionDTO[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [indexing, setIndexing] = useState(false);

  // Upload state
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
  const [uploadCatId, setUploadCatId] = useState("");
  const [uploadColIds, setUploadColIds] = useState<string[]>([]);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Edit photo modal
  const [editingPhoto, setEditingPhoto] = useState<PhotoDTO | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCatId, setEditCatId] = useState("");
  const [editColIds, setEditColIds] = useState<string[]>([]);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editActive, setEditActive] = useState(true);

  // Category & Collection creation
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newColName, setNewColName] = useState("");
  const [newColDesc, setNewColDesc] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, photosRes, catRes, colRes, revRes, usersRes] =
        await Promise.all([
          fetch("/api/admin/stats", { cache: "no-store" }),
          fetch("/api/admin/photos", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/collections", { cache: "no-store" }),
          fetch("/api/admin/reviews", { cache: "no-store" }),
          fetch("/api/admin/users", { cache: "no-store" }),
        ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s.stats);
        setRecentPhotos(s.recentPhotos ?? []);
        setMostViewed(s.mostViewedPhotos ?? []);
        setActivity(s.recentActivity ?? []);
      }
      if (photosRes.ok) setPhotos((await photosRes.json()).photos ?? []);
      if (catRes.ok) setCategories((await catRes.json()).categories ?? []);
      if (colRes.ok) setCollections((await colRes.json()).collections ?? []);
      if (revRes.ok) setReviews((await revRes.json()).reviews ?? []);
      if (usersRes.ok) setUsers((await usersRes.json()).users ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login");
        return;
      }
      if (user.role !== "ADMIN") {
        router.replace("/");
        return;
      }
      loadAll();
    }
  }, [user, authLoading, router, loadAll]);

  const handleIndexWorkspace = async () => {
    setIndexing(true);
    try {
      const res = await fetch("/api/admin/index-photos", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Scan failed", "error");
        return;
      }
      const r = data.result;
      showToast(
        `Scanned ${r.scannedFiles} files: ${r.newlyIndexed} new, ${r.duplicatesFound} duplicates`,
        "success"
      );
      await loadAll();
    } finally {
      setIndexing(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFiles || uploadFiles.length === 0) {
      showToast("Please select one or more image files.", "error");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(uploadFiles).forEach((f) => fd.append("files", f));
      if (uploadCatId) fd.append("categoryId", uploadCatId);
      if (uploadColIds.length > 0) fd.append("collectionIds", uploadColIds.join(","));
      if (uploadTitle) fd.append("titlePrefix", uploadTitle);
      if (uploadDesc) fd.append("description", uploadDesc);
      fd.append("isFeatured", String(uploadFeatured));

      const res = await fetch("/api/admin/photos", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Upload failed", "error");
        return;
      }
      showToast(`Uploaded ${data.created?.length ?? 0} photograph(s).`, "success");
      setUploadFiles(null);
      setUploadTitle("");
      setUploadDesc("");
      setUploadColIds([]);
      await loadAll();
    } finally {
      setUploading(false);
    }
  };

  const openEditModal = (p: PhotoDTO) => {
    setEditingPhoto(p);
    setEditTitle(p.title);
    setEditDesc(p.description ?? "");
    setEditCatId(p.categoryId ?? "");
    setEditColIds(p.collections?.map((c) => c.collection.id) ?? []);
    setEditFeatured(p.isFeatured);
    setEditActive(p.isActive);
  };

  const handleSavePhotoEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    const res = await fetch(`/api/admin/photos/${editingPhoto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        description: editDesc,
        categoryId: editCatId || null,
        collectionIds: editColIds,
        isFeatured: editFeatured,
        isActive: editActive,
      }),
    });
    if (res.ok) {
      showToast("Photograph updated", "success");
      setEditingPhoto(null);
      await loadAll();
    } else {
      showToast("Failed to update photograph", "error");
    }
  };

  const handleDeletePhoto = async (photo: PhotoDTO) => {
    if (!confirm(`Remove "${photo.title}" from the PhotoReview gallery?`)) return;
    const res = await fetch(`/api/admin/photos/${photo.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Photograph removed from gallery", "success");
      await loadAll();
    } else {
      showToast("Failed to remove photograph", "error");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName, description: newCatDesc }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Category created", "success");
      setNewCatName("");
      setNewCatDesc("");
      await loadAll();
    } else {
      showToast(data.error ?? "Failed to create category", "error");
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Category deleted", "success");
      await loadAll();
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newColName, description: newColDesc, isFeatured: true }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Collection created", "success");
      setNewColName("");
      setNewColDesc("");
      await loadAll();
    } else {
      showToast(data.error ?? "Failed to create collection", "error");
    }
  };

  const handleDeleteCollection = async (id: string, name: string) => {
    if (!confirm(`Delete collection "${name}"?`)) return;
    const res = await fetch(`/api/admin/collections/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Collection deleted", "success");
      await loadAll();
    }
  };

  const handleModerateReview = async (reviewId: string, status: string) => {
    const res = await fetch(`/api/admin/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Review marked ${status}`, "success");
      await loadAll();
    }
  };

  const handleToggleUser = async (u: AdminUser) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (res.ok) {
      showToast(`User ${!u.isActive ? "activated" : "deactivated"}`, "success");
      await loadAll();
    } else {
      const data = await res.json();
      showToast(data.error ?? "Action failed", "error");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-royal border-t-transparent" />
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="min-h-screen bg-surface-secondary">
      <div className="bg-navy text-white py-8 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              Protected Administration
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              PhotoReview Admin Dashboard
            </h1>
          </div>

          <button
            type="button"
            onClick={handleIndexWorkspace}
            disabled={indexing}
            className="inline-flex items-center gap-2 rounded-xl bg-royal hover:bg-royal-hover px-4 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            <FolderSync className={`h-4 w-4 ${indexing ? "animate-spin" : ""}`} />
            {indexing ? "Scanning Workspace..." : "Scan Workspace Folders"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: "overview", label: "Overview & Analytics" },
            { id: "photos", label: `Photos & Upload (${photos.length})` },
            { id: "taxonomy", label: "Categories & Collections" },
            { id: "reviews", label: `Reviews (${reviews.length})` },
            { id: "users", label: `Users (${users.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                tab === item.id
                  ? "bg-navy text-white shadow-sm"
                  : "bg-white text-navy hover:bg-slate-50 border border-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard
                label="Total Photographs"
                value={stats.totalPhotos}
                icon={<Camera className="h-5 w-5 text-royal" />}
              />
              <StatCard
                label="Registered Users"
                value={stats.totalUsers}
                icon={<Users className="h-5 w-5 text-royal" />}
              />
              <StatCard
                label="Total Reviews"
                value={stats.totalReviews}
                icon={<MessageSquare className="h-5 w-5 text-royal" />}
              />
              <StatCard
                label="Average Rating"
                value={stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}/5` : "—"}
                icon={<Star className="h-5 w-5 text-amber-400 fill-amber-400" />}
              />
              <StatCard
                label="Pending Reviews"
                value={stats.pendingReviews}
                icon={<Activity className="h-5 w-5 text-cyan" />}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
                <h2 className="font-display text-lg font-bold text-navy mb-4">
                  Recently Indexed / Uploaded
                </h2>
                <div className="space-y-3">
                  {recentPhotos.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <img
                        src={p.thumbnailUrl}
                        alt={p.title}
                        className="h-12 w-16 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/photo/${p.id}`}
                          className="text-sm font-semibold text-navy hover:text-royal truncate block"
                        >
                          {p.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.width}×{p.height} • {formatBytes(p.fileSize)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
                <h2 className="font-display text-lg font-bold text-navy mb-4">
                  Most Viewed Photographs
                </h2>
                <div className="space-y-3">
                  {mostViewed.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <img
                        src={p.thumbnailUrl}
                        alt={p.title}
                        className="h-12 w-16 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/photo/${p.id}`}
                          className="text-sm font-semibold text-navy hover:text-royal truncate block"
                        >
                          {p.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.viewCount} views • {p.reviewCount} reviews
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100">
              <h2 className="font-display text-lg font-bold text-navy mb-4">
                Recent Admin Activity
              </h2>
              {activity.length === 0 ? (
                <p className="text-sm text-slate-500">No admin activity recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-sm">
                  {activity.map((a) => (
                    <div
                      key={a.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-semibold text-navy">{a.action}</span>
                        {a.details && (
                          <span className="text-slate-600"> — {a.details}</span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {a.admin.name} • {formatDate(a.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHOTOS & UPLOAD TAB */}
        {tab === "photos" && (
          <div className="space-y-8">
            <form
              onSubmit={handleUpload}
              className="rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2">
                <Upload className="h-5 w-5 text-royal" />
                Upload Multiple Photographs
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Select Image Files (JPG, PNG, WEBP, GIF)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => setUploadFiles(e.target.files)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={uploadCatId}
                    onChange={(e) => setUploadCatId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Select category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Title Prefix (optional)
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g., Campus Event"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={uploadDesc}
                    onChange={(e) => setUploadDesc(e.target.value)}
                    placeholder="Brief description for uploaded photos"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Assign Collections
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {collections.map((col) => {
                      const active = uploadColIds.includes(col.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() =>
                            setUploadColIds((prev) =>
                              active
                                ? prev.filter((id) => id !== col.id)
                                : [...prev, col.id]
                            )
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                            active
                              ? "bg-royal text-white border-royal"
                              : "bg-surface-secondary text-navy border-slate-200"
                          }`}
                        >
                          {col.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={uploadFeatured}
                    onChange={(e) => setUploadFeatured(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Feature on Home Page
                </label>
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-royal hover:bg-royal-hover px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload Photographs"}
                </button>
              </div>
            </form>

            <div className="rounded-2xl bg-white shadow-card border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-secondary text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Photo</th>
                      <th className="px-4 py-3">Title &amp; Category</th>
                      <th className="px-4 py-3">Dimensions</th>
                      <th className="px-4 py-3">Rating</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {photos.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3">
                          <img
                            src={p.thumbnailUrl}
                            alt={p.title}
                            className="h-12 w-16 rounded-lg object-cover"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/photo/${p.id}`}
                            className="font-semibold text-navy hover:text-royal block"
                          >
                            {p.title}
                          </Link>
                          <span className="text-xs text-slate-500">
                            {p.category?.name ?? "Uncategorized"}
                            {p.isDuplicate && " • Duplicate"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {p.width}×{p.height}
                          <br />
                          {formatBytes(p.fileSize)}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {p.reviewCount > 0
                            ? `${p.averageRating.toFixed(1)} (${p.reviewCount})`
                            : "No reviews"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                p.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {p.isActive ? "Active" : "Hidden"}
                            </span>
                            {p.isFeatured && (
                              <span className="rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 text-[11px] font-semibold">
                                Featured
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-royal-light text-royal px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(p)}
                            aria-label={`Delete ${p.title}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 text-rose-600 px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAXONOMY TAB */}
        {tab === "taxonomy" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-5">
              <h2 className="font-display text-lg font-bold text-navy">
                Manage Categories
              </h2>
              <form onSubmit={handleCreateCategory} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Description (optional)"
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-royal px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{c.name}</p>
                      <p className="text-xs text-slate-500">
                        {c.photoCount ?? 0} photos
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id, c.name)}
                      className="text-rose-500 hover:text-rose-700 p-1.5"
                      aria-label={`Delete category ${c.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-5">
              <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2">
                <Layers className="h-5 w-5 text-royal" />
                Manage Collections
              </h2>
              <form onSubmit={handleCreateCollection} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="New collection name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newColDesc}
                    onChange={(e) => setNewColDesc(e.target.value)}
                    placeholder="Description (optional)"
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-royal px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100">
                {collections.map((col) => (
                  <div
                    key={col.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy">{col.name}</p>
                      <p className="text-xs text-slate-500">
                        {col.photoCount ?? 0} photos
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCollection(col.id, col.name)}
                      className="text-rose-500 hover:text-rose-700 p-1.5"
                      aria-label={`Delete collection ${col.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS MODERATION TAB */}
        {tab === "reviews" && (
          <div className="rounded-2xl bg-white p-6 shadow-card border border-slate-100 space-y-4">
            <h2 className="font-display text-lg font-bold text-navy">
              Review Moderation
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No reviews have been submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={r.photo.thumbnailUrl}
                        alt={r.photo.title}
                        className="h-14 w-16 rounded-lg object-cover shrink-0"
                      />
                      <div>
                        <Link
                          href={`/photo/${r.photo.id}`}
                          className="text-sm font-bold text-navy hover:text-royal"
                        >
                          {r.photo.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          By {r.user.name} ({r.user.email}) • {r.rating}★ • Status:{" "}
                          <span className="font-semibold">{r.status}</span>
                        </p>
                        <p className="mt-1 text-sm text-slate-700">{r.comment}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleModerateReview(r.id, "APPROVED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-emerald-700 px-3 py-1.5 text-xs font-semibold"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateReview(r.id, "HIDDEN")}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 text-amber-700 px-3 py-1.5 text-xs font-semibold"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateReview(r.id, "REJECTED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 text-rose-600 px-3 py-1.5 text-xs font-semibold"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* USERS TAB */}
        {tab === "users" && (
          <div className="rounded-2xl bg-white shadow-card border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-secondary text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Activity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-navy">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-royal-light text-royal px-2.5 py-0.5 text-xs font-semibold">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {u._count.reviews} reviews • {u._count.favourites} favourites
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== user.id && (
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Edit Photo Modal */}
      {editingPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={handleSavePhotoEdit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-navy">
                Edit Photograph
              </h2>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Category
              </label>
              <select
                value={editCatId}
                onChange={(e) => setEditCatId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Collections
              </label>
              <div className="flex flex-wrap gap-1.5">
                {collections.map((col) => {
                  const active = editColIds.includes(col.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() =>
                        setEditColIds((prev) =>
                          active
                            ? prev.filter((id) => id !== col.id)
                            : [...prev, col.id]
                        )
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                        active
                          ? "bg-royal text-white border-royal"
                          : "bg-surface-secondary text-navy border-slate-200"
                      }`}
                    >
                      {col.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-navy">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                />
                Featured
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-navy">
                <input
                  type="checkbox"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                />
                Visible in Gallery
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-royal hover:bg-royal-hover px-5 py-2 text-sm font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card border border-slate-100">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {label}
        </span>
        {icon}
      </div>
      <p className="mt-2 font-display text-2xl font-bold text-navy">{value}</p>
    </div>
  );
}
