import { z } from 'zod';
import { minorAmountSchema, pageQuerySchema, slugSchema, type ImageRef, type Money, type Paginated } from './common.js';

/* ---------- Categories ---------- */

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface Category extends CategoryRef {
  description?: string;
  image?: ImageRef;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  /** Products in this category and all its descendants. */
  productCount: number;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface CategoryDetail extends Category {
  /** From the root down to this category's parent. */
  breadcrumb: CategoryRef[];
  children: Category[];
}

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: slugSchema.optional(),
  description: z.string().trim().max(500).optional(),
  parentId: z.string().min(1).nullable().default(null),
  isActive: z.boolean().default(true),
  imageKey: z.string().min(1).optional(),
});
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export const updateCategorySchema = categoryInputSchema.omit({ parentId: true }).partial();
export type UpdateCategoryRequest = z.infer<typeof updateCategorySchema>;

export const moveCategorySchema = z.object({
  parentId: z.string().min(1).nullable(),
  /** Position among the new siblings, 0-based. Omit to append. */
  position: z.number().int().min(0).optional(),
});
export type MoveCategoryRequest = z.infer<typeof moveCategorySchema>;

/* ---------- Products (storefront) ---------- */

export type ProductStatus = 'draft' | 'active' | 'archived';
export type StockLevel = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  /** e.g. "M / Red". Empty for simple products. */
  title: string;
  /** e.g. { Size: "M", Color: "Red" }. Empty for simple products. */
  options: Record<string, string>;
  price: Money;
  compareAtPrice?: Money;
  stockLevel: StockLevel;
  /** Set only when stock is low, to show "Only N left". */
  lowStockQuantity?: number;
}

export interface ProductSummary {
  id: string;
  title: string;
  slug: string;
  image?: ImageRef;
  /** Second photo, for a hover swap on product cards. */
  secondaryImage?: ImageRef;
  /** Lowest variant price. */
  price: Money;
  compareAtPrice?: Money;
  priceRange: { min: Money; max: Money };
  inStock: boolean;
  hasVariants: boolean;
  isFeatured: boolean;
  primaryCategory: CategoryRef;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  images: ImageRef[];
  categories: CategoryRef[];
  options: ProductOption[];
  variants: ProductVariant[];
}

export const PRODUCT_SORTS = ['newest', 'price_asc', 'price_desc', 'name_asc'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export const productListQuerySchema = pageQuerySchema.extend({
  /** Category slug; includes all descendant categories. */
  category: z.string().trim().optional(),
  q: z.string().trim().optional(),
  sort: z.enum(PRODUCT_SORTS).default('newest'),
  /** Minor units. */
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  inStock: z.stringbool().optional(),
  featured: z.stringbool().optional(),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

export interface ProductListResponse extends Paginated<ProductSummary> {
  /** Price range across all matches, for the price filter. */
  priceRange: { min: Money; max: Money } | null;
}

/* ---------- Products (admin) ---------- */

export interface AdminVariant {
  id: string;
  sku: string;
  title: string;
  options: Record<string, string>;
  price: Money;
  compareAtPrice?: Money;
  onHand: number;
  lowStockThreshold: number;
  stockLevel: StockLevel;
}

export interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: ProductStatus;
  isFeatured: boolean;
  images: ImageRef[];
  categories: CategoryRef[];
  primaryCategoryId: string;
  hasVariants: boolean;
  options: ProductOption[];
  variants: AdminVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductSummary {
  id: string;
  title: string;
  slug: string;
  status: ProductStatus;
  isFeatured: boolean;
  image?: ImageRef;
  priceRange: { min: Money; max: Money };
  totalStock: number;
  variantCount: number;
  stockLevel: StockLevel;
  categories: CategoryRef[];
  updatedAt: string;
}

export const adminProductListQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().optional(),
  status: z.enum(['draft', 'active', 'archived']).optional(),
  category: z.string().trim().optional(),
  stockLevel: z.enum(['in_stock', 'low_stock', 'out_of_stock']).optional(),
});
export type AdminProductListQuery = z.infer<typeof adminProductListQuerySchema>;

export const variantInputSchema = z.object({
  /** Existing variant id when updating. Omit to create a variant. */
  id: z.string().min(1).optional(),
  sku: z.string().trim().min(1).max(64),
  options: z.record(z.string(), z.string()).default({}),
  price: minorAmountSchema,
  compareAtPrice: minorAmountSchema.optional(),
  /** Starting stock for new variants only. Change stock later through inventory adjustments. */
  initialStock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
});
export type VariantInput = z.infer<typeof variantInputSchema>;

export const productInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: slugSchema.optional(),
  description: z.string().max(20_000).default(''),
  status: z.enum(['draft', 'active', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
  imageKeys: z.array(z.string().min(1)).max(12).default([]),
  categoryIds: z.array(z.string().min(1)).min(1, 'Choose at least one category'),
  primaryCategoryId: z.string().min(1).optional(),
  /** Empty for a simple product. */
  options: z
    .array(z.object({ name: z.string().trim().min(1).max(40), values: z.array(z.string().trim().min(1).max(40)).min(1) }))
    .max(3)
    .default([]),
  variants: z.array(variantInputSchema).min(1, 'A product needs at least one variant'),
});
export type ProductInput = z.infer<typeof productInputSchema>;
