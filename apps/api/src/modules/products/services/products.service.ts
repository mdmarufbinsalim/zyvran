import type {
  Actor,
  AdminProduct,
  AdminProductListQuery,
  AdminProductSummary,
  Paginated,
  ProductDetail,
  ProductInput,
  ProductListQuery,
  ProductListResponse,
} from '@zyvran/contracts';

/** Products and their variants (SPEC.md section 6.1). */
export abstract class ProductsService {
  /** Storefront: active products in visible categories. */
  abstract list(query: ProductListQuery): Promise<ProductListResponse>;
  abstract getBySlug(slug: string): Promise<ProductDetail>;

  abstract adminList(query: AdminProductListQuery): Promise<Paginated<AdminProductSummary>>;
  abstract adminGet(id: string): Promise<AdminProduct>;
  abstract create(input: ProductInput, actor: Actor): Promise<AdminProduct>;
  abstract update(id: string, input: ProductInput, actor: Actor): Promise<AdminProduct>;
  abstract remove(id: string): Promise<void>;
}
