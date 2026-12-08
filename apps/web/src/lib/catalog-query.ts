import { productListQuerySchema, type ProductListQuery } from '@zyvran/contracts';

type SearchParams = Record<string, string | string[] | undefined>;

/** URL search params → a valid product query (bad values fall back to defaults). */
export function parseCatalogQuery(sp: SearchParams, extra: Partial<ProductListQuery> = {}): ProductListQuery {
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const parsed = productListQuerySchema.safeParse({ limit: 24, ...flat, ...extra });
  return parsed.success ? parsed.data : productListQuerySchema.parse({ limit: 24, ...extra });
}
