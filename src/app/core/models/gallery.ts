import { CategoryScope } from './catalog/admin/category-admin';

/** «معرضنا»: the showroom photos and videos. Mirrors the backend gallery DTOs. */

/** The category an entry leads to. */
export interface GalleryCategory {
  id: number;
  slug: string;
  name: string;
  scope: CategoryScope;
}

/** A video or a photo: exactly one of videoUrl and imageUrl is there. */
export interface PublicGalleryVideo {
  id: number;
  title?: string | null;
  description?: string | null;
  videoUrl?: string | null;
  imageUrl?: string | null;
  posterUrl?: string | null;
  category?: GalleryCategory | null;
}

export interface AdminGalleryVideo {
  id: number;
  titleAr?: string | null;
  titleEn?: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  videoUrl?: string | null;
  posterUrl?: string | null;
  imageUrl?: string | null;
  categoryId?: number | null;
  categoryName?: string | null;
  active: boolean;
  position: number;
  /** On and with its video or photo: visitors see it. */
  showing: boolean;
  updatedAt?: string | null;
}

export interface GalleryVideoSaveRequest {
  titleAr?: string | null;
  titleEn?: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  categoryId?: number | null;
  active?: boolean;
}
