import { Money } from '../common/money';
import { FulfillmentType } from '../../enums/fulfillment-type';
import { ShippingSizeClass } from '../../enums/shipping-size-class';
import { SortOption } from '../../enums/sort-option';
import { AttributeGroupResponse } from './attribute';
import { BrandResponse } from './brand';
import { CategoryBreadcrumbItem } from './category';
import { ImageResponse } from './image';
import { VariantResponse } from './variant';
import { ProductBadge } from '../product-label';

export interface ProductSummaryResponse {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  brandName: string;
  categorySlug: string;
  imageUrl: string;
  imageAlt: string;
  minPrice: Money;
  maxPrice: Money;
  compareAtPrice: Money;
  discountPercent: number;
  inStock: boolean;
  availableQty: number;
  featured: boolean;
  newArrival: boolean;
  fulfillmentType: FulfillmentType;
  shippingSizeClass: ShippingSizeClass | null;
  requiresAssembly: boolean;
  assemblyFee: Money | null;
  /** Average stars of the approved reviews; absent when there are none. */
  ratingAvg?: number | null;
  ratingCount?: number | null;
  /** When the running discount that lowers this price ends; absent when none applies. */
  saleEndsAt?: string | null;
  /** The one specification chosen in the admin to show on the card; absent when none applies. */
  cardSpec?: ProductSpecification | null;
  /** The labels to show as badges, in display order. */
  labels?: ProductBadge[] | null;
  /** Code of the piece whose price the card shows; what analytics calls the product. */
  sku?: string | null;
}

export interface ProductDetailResponse {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  brand: BrandResponse;
  categoryPath: CategoryBreadcrumbItem[];
  priceRange: { min: Money; max: Money };
  variantOptions: AttributeGroupResponse[];
  variants: VariantResponse[];
  specifications: ProductSpecification[];
  images: ImageResponse[];
  inStock: boolean;
  featured: boolean;
  newArrival: boolean;
  fulfillmentType: FulfillmentType;
  shippingSizeClass: ShippingSizeClass | null;
  requiresAssembly: boolean;
  assemblyFee: Money | null;
  ratingAvg?: number | null;
  ratingCount?: number | null;
  /** The running discount that lowers a price of this product: the badge and the countdown. */
  sale?: { promotionId: number; name: string; percent: number; endsAt: string } | null;
  /** The labels to show as badges, in display order. */
  labels?: ProductBadge[] | null;
  seo: ProductSeo;
}

export interface ProductSpecification {
  code: string;
  name: string;
  value: string;
}

export interface ProductSeo {
  metaTitle: string;
  metaDescription: string;
  canonicalPath: string;
}

export interface ProductFilter {
  q?: string;
  categoryId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  attributeValueIds?: number[];
  inStockOnly?: boolean;
  featured?: boolean;
  newArrival?: boolean;
  /** Only products that are cheaper right now because of a running discount. */
  onSale?: boolean;
  /** Only products under this label. */
  labelId?: number;
  sort?: SortOption;
  page?: number;
  size?: number;
}
