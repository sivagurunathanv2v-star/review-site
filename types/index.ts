export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  photoCount?: number;
  coverImage?: string | null;
}

export interface CollectionDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isFeatured: boolean;
  photoCount?: number;
  coverImage?: string | null;
}

export interface PhotoDTO {
  id: string;
  title: string;
  description: string | null;
  filename: string;
  thumbnailUrl: string;
  originalUrl: string;
  mimeType: string;
  width: number;
  height: number;
  fileSize: number;
  isDuplicate: boolean;
  sourceFolder: string | null;
  isFeatured: boolean;
  isActive: boolean;
  viewCount: number;
  averageRating: number;
  reviewCount: number;
  categoryId: string | null;
  category?: { id: string; name: string; slug: string; icon?: string | null } | null;
  collections?: { collection: { id: string; name: string; slug: string } }[];
  createdAt: string;
}

export interface ReviewDTO {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  status: string;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  hasVotedHelpful?: boolean;
}
