/** «معرضنا»: the showroom videos. Mirrors the backend gallery DTOs. */

export interface PublicGalleryVideo {
  id: number;
  title: string;
  description?: string | null;
  videoUrl: string;
  posterUrl?: string | null;
}

export interface AdminGalleryVideo {
  id: number;
  titleAr: string;
  titleEn?: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  videoUrl?: string | null;
  posterUrl?: string | null;
  active: boolean;
  position: number;
  /** On and with a video file: visitors see it. */
  showing: boolean;
  updatedAt?: string | null;
}

export interface GalleryVideoSaveRequest {
  titleAr: string;
  titleEn?: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  active?: boolean;
}
