/** The labels staff make for groups of products, next to the built-in best sellers and new arrivals. */
export type LabelTheme = 'GOLD' | 'DARK' | 'RED' | 'GREEN' | 'BLUE';

/** An active label, in the language asked for. Its products are at `/products?labelId=`. */
export interface ProductLabel {
  id: number;
  name: string;
  theme: LabelTheme;
  /** Whether the home page has a strip for it. */
  showOnHome: boolean;
}

/** A label worn by a product card. */
export interface ProductBadge {
  id: number;
  name: string;
  theme: LabelTheme;
}

export interface AdminProductLabel {
  id: number;
  nameAr: string;
  nameEn?: string | null;
  theme: LabelTheme;
  active: boolean;
  showOnHome: boolean;
  showAsBadge: boolean;
  position: number;
  /** Drafts included, archived products not. */
  productCount: number;
}

export interface ProductLabelSaveRequest {
  nameAr: string;
  nameEn: string | null;
  theme: LabelTheme;
  active: boolean;
  showOnHome: boolean;
  showAsBadge: boolean;
}

export interface LabelledProduct {
  id: number;
  slug: string;
  name: string;
  status: string;
  imageUrl?: string | null;
}
