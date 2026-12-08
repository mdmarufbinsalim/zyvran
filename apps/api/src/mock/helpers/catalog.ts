import type { CategoryRecord, ProductRecord, VariantRecord } from '../mock-data.types.js';
import type { CategoryRef, ImageRef, StockLevel } from '@zyvran/contracts';
import type { MockDataStore } from '../mock-data.store.js';

export function variantTitle(variant: Pick<VariantRecord, 'options'>): string {
  return Object.values(variant.options).join(' / ');
}

export function stockLevel(onHand: number, lowStockThreshold: number): StockLevel {
  if (onHand <= 0) return 'out_of_stock';
  if (onHand <= lowStockThreshold) return 'low_stock';
  return 'in_stock';
}

export function categoryRef(c: CategoryRecord): CategoryRef {
  return { id: c.id, name: c.name, slug: c.slug };
}

/** The category and all of its descendants. */
export function subtreeIds(store: MockDataStore, rootId: string): Set<string> {
  const ids = new Set<string>([rootId]);
  let added = true;
  while (added) {
    added = false;
    for (const c of store.categories) {
      if (c.parentId && ids.has(c.parentId) && !ids.has(c.id)) {
        ids.add(c.id);
        added = true;
      }
    }
  }
  return ids;
}

/** Ancestors from the root down to the category's parent. */
export function ancestors(store: MockDataStore, category: CategoryRecord): CategoryRecord[] {
  const chain: CategoryRecord[] = [];
  let parentId = category.parentId;
  while (parentId) {
    const parent = store.categories.find((c) => c.id === parentId);
    if (!parent) break;
    chain.unshift(parent);
    parentId = parent.parentId;
  }
  return chain;
}

/** True if the category and every ancestor is active. */
export function isCategoryVisible(store: MockDataStore, category: CategoryRecord): boolean {
  return category.isActive && ancestors(store, category).every((a) => a.isActive);
}

export function productVariants(store: MockDataStore, productId: string): VariantRecord[] {
  return store.variants.filter((v) => v.productId === productId).sort((a, b) => a.position - b.position);
}

export function productImage(product: ProductRecord): ImageRef | undefined {
  return product.images[0];
}

/**
 * Placeholder image for mock data. The key is "mock/<icon>/<seed>"; templates may
 * draw their own artwork for these keys. `url` is a generic fallback photo.
 */
export function placeholderImage(seed: string, alt?: string, icon = 'package'): ImageRef {
  return { key: `mock/${icon}/${seed}`, url: `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/800`, alt };
}
