/** The furniture and architectural banners. Mirrors the backend department banner DTOs. */

export type Department = 'FURNITURE' | 'ARCHITECTURAL';

/** What staff changed, in the visitor's language. An absent field keeps the built-in picture or words. */
export interface PublicDepartmentBanner {
  department: Department;
  title?: string | null;
  subtitle?: string | null;
  button?: string | null;
  imageUrl?: string | null;
  imageMobileUrl?: string | null;
}

export interface DepartmentBannerSaveRequest {
  titleAr: string | null;
  titleEn: string | null;
  subtitleAr: string | null;
  subtitleEn: string | null;
  buttonAr: string | null;
  buttonEn: string | null;
}

export interface AdminDepartmentBanner extends DepartmentBannerSaveRequest {
  department: Department;
  imageUrl?: string | null;
  imageMobileUrl?: string | null;
  updatedAt?: string | null;
}
