import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  Actor,
  AdminProduct,
  AdminProductListQuery,
  AdminProductSummary,
  ImageRef,
  Paginated,
  ProductDetail,
  ProductInput,
  ProductListQuery,
  ProductListResponse,
  ProductSummary,
} from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { money } from '../../../common/utils/money.js';
import { paginate } from '../../../common/utils/pagination.js';
import { includesText, slugify, uniqueSlug } from '../../../common/utils/text.js';
import { nowIso } from '../../../common/utils/time.js';
import {
  categoryRef,
  isCategoryVisible,
  productImage,
  productVariants,
  stockLevel,
  subtreeIds,
  variantTitle,
} from '../../../mock/helpers/catalog.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { ProductRecord, VariantRecord } from '../../../mock/mock-data.types.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { ProductsService } from './products.service.js';

@Injectable()
export class MockProductsService extends ProductsService {
  constructor(
    private readonly store: MockDataStore,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  /* ---------- Storefront ---------- */

  async list(q: ProductListQuery): Promise<ProductListResponse> {
    let products = this.store.products.filter((p) => p.status === 'active' && this.isVisible(p));

    if (q.category) {
      const category = this.store.categories.find((c) => c.slug === q.category);
      if (!category || !isCategoryVisible(this.store, category)) throw new NotFoundException('Category not found');
      const ids = subtreeIds(this.store, category.id);
      products = products.filter((p) => p.categoryIds.some((id) => ids.has(id)));
    }
    if (q.q) {
      const needle = q.q;
      products = products.filter((p) => includesText([p.title, p.description, ...this.variants(p).map((v) => v.sku)], needle));
    }
    if (q.featured !== undefined) products = products.filter((p) => p.isFeatured === q.featured);
    if (q.inStock) products = products.filter((p) => this.variants(p).some((v) => v.onHand > 0));

    // The price range covers matches before the price filter, so the slider bounds stay put.
    const prices = products.map((p) => this.minPrice(p));
    const currency = this.store.settings.currency;
    const priceRange = prices.length
      ? { min: money(Math.min(...prices), currency), max: money(Math.max(...prices), currency) }
      : null;

    if (q.minPrice !== undefined) products = products.filter((p) => this.minPrice(p) >= q.minPrice!);
    if (q.maxPrice !== undefined) products = products.filter((p) => this.minPrice(p) <= q.maxPrice!);

    const sorters: Record<ProductListQuery['sort'], (a: ProductRecord, b: ProductRecord) => number> = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      price_asc: (a, b) => this.minPrice(a) - this.minPrice(b),
      price_desc: (a, b) => this.minPrice(b) - this.minPrice(a),
      name_asc: (a, b) => a.title.localeCompare(b.title),
    };
    products.sort(sorters[q.sort]);

    return { ...paginate(products.map((p) => this.toSummary(p)), q), priceRange };
  }

  async getBySlug(slug: string): Promise<ProductDetail> {
    const p = this.store.products.find((x) => x.slug === slug && x.status === 'active');
    if (!p || !this.isVisible(p)) throw new NotFoundException('Product not found');
    const currency = this.store.settings.currency;
    return {
      ...this.toSummary(p),
      description: p.description,
      images: p.images,
      categories: this.categoriesOf(p).map(categoryRef),
      options: p.options,
      variants: this.variants(p).map((v) => {
        const level = stockLevel(v.onHand, v.lowStockThreshold);
        return {
          id: v.id,
          sku: v.sku,
          title: variantTitle(v),
          options: v.options,
          price: money(v.price, currency),
          compareAtPrice: v.compareAtPrice ? money(v.compareAtPrice, currency) : undefined,
          stockLevel: level,
          lowStockQuantity: level === 'low_stock' ? v.onHand : undefined,
        };
      }),
    };
  }

  /* ---------- Admin ---------- */

  async adminList(q: AdminProductListQuery): Promise<Paginated<AdminProductSummary>> {
    let products = [...this.store.products];
    if (q.status) products = products.filter((p) => p.status === q.status);
    if (q.category) {
      const category = this.store.categories.find((c) => c.slug === q.category || c.id === q.category);
      const ids = category ? subtreeIds(this.store, category.id) : new Set<string>();
      products = products.filter((p) => p.categoryIds.some((id) => ids.has(id)));
    }
    if (q.q) {
      const needle = q.q;
      products = products.filter((p) => includesText([p.title, p.slug, ...this.variants(p).map((v) => v.sku)], needle));
    }
    let items = products.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((p) => this.toAdminSummary(p));
    if (q.stockLevel) items = items.filter((i) => i.stockLevel === q.stockLevel);
    return paginate(items, q);
  }

  async adminGet(id: string): Promise<AdminProduct> {
    return this.toAdmin(this.product(id));
  }

  async create(input: ProductInput, actor: Actor): Promise<AdminProduct> {
    const now = nowIso();
    const product: ProductRecord = {
      id: newId('prd'),
      title: input.title,
      slug: this.resolveSlug(input.slug ?? slugify(input.title), input.slug !== undefined),
      description: input.description,
      status: input.status,
      isFeatured: input.isFeatured,
      images: this.resolveImages(input.imageKeys, []),
      ...this.resolveCategories(input),
      options: this.validateOptions(input),
      createdAt: now,
      updatedAt: now,
    };
    this.validateSkus(input, undefined);
    this.store.products.push(product);
    await this.saveVariants(product, input, actor);
    return this.toAdmin(product);
  }

  async update(id: string, input: ProductInput, actor: Actor): Promise<AdminProduct> {
    const product = this.product(id);
    const options = this.validateOptions(input);
    this.validateSkus(input, product.id);
    const unknown = input.variants.filter((v) => v.id && !this.variants(product).some((x) => x.id === v.id));
    if (unknown.length) throw new BadRequestException('Some variants do not belong to this product');

    if (input.slug && input.slug !== product.slug) product.slug = this.resolveSlug(input.slug, true);
    Object.assign(product, {
      title: input.title,
      description: input.description,
      status: input.status,
      isFeatured: input.isFeatured,
      images: this.resolveImages(input.imageKeys, product.images),
      ...this.resolveCategories(input),
      options,
      updatedAt: nowIso(),
    });
    await this.saveVariants(product, input, actor);
    return this.toAdmin(product);
  }

  async remove(id: string): Promise<void> {
    const product = this.product(id);
    if (this.store.orders.some((o) => o.items.some((i) => i.productId === id))) {
      throw new ConflictException('This product has orders. Archive it instead of deleting');
    }
    this.store.products = this.store.products.filter((p) => p !== product);
    this.store.variants = this.store.variants.filter((v) => v.productId !== id);
  }

  /* ---------- Validation ---------- */

  private validateOptions(input: ProductInput) {
    const names = input.options.map((o) => o.name);
    if (new Set(names).size !== names.length) throw new BadRequestException('Option names must be different');
    if (input.options.length === 0) {
      if (input.variants.length !== 1) throw new BadRequestException('A product without options has exactly one variant');
      if (Object.keys(input.variants[0].options).length) throw new BadRequestException('A product without options cannot have variant options');
      return [];
    }
    const seen = new Set<string>();
    for (const v of input.variants) {
      const keys = Object.keys(v.options).sort();
      if (keys.join('|') !== [...names].sort().join('|')) {
        throw new BadRequestException(`Variant ${v.sku} must set exactly these options: ${names.join(', ')}`);
      }
      for (const o of input.options) {
        if (!o.values.includes(v.options[o.name])) {
          throw new BadRequestException(`Variant ${v.sku}: "${v.options[o.name]}" is not a value of ${o.name}`);
        }
      }
      const combo = names.map((n) => v.options[n]).join(' / ');
      if (seen.has(combo)) throw new BadRequestException(`Two variants share the options ${combo}`);
      seen.add(combo);
    }
    return input.options.map((o) => ({ name: o.name, values: [...new Set(o.values)] }));
  }

  private validateSkus(input: ProductInput, productId: string | undefined) {
    const skus = input.variants.map((v) => v.sku);
    if (new Set(skus).size !== skus.length) throw new BadRequestException('Each variant needs a different SKU');
    const clash = this.store.variants.find((v) => v.productId !== productId && skus.includes(v.sku));
    if (clash) throw new ConflictException(`SKU ${clash.sku} is already used by another product`);
  }

  private resolveCategories(input: ProductInput) {
    for (const id of input.categoryIds) {
      if (!this.store.categories.some((c) => c.id === id)) throw new BadRequestException(`Category ${id} not found`);
    }
    const primary = input.primaryCategoryId ?? input.categoryIds[0];
    if (!input.categoryIds.includes(primary)) throw new BadRequestException('The main category must be one of the chosen categories');
    return { categoryIds: [...new Set(input.categoryIds)], primaryCategoryId: primary };
  }

  private resolveImages(keys: string[], current: ImageRef[]): ImageRef[] {
    return keys.map((key) => {
      const existing = current.find((i) => i.key === key);
      if (existing) return existing;
      const media = this.store.media.find((m) => m.key === key && m.status === 'confirmed');
      if (!media) throw new BadRequestException(`Image ${key} not found. Upload it first`);
      return { key: media.key, url: media.url, alt: media.alt };
    });
  }

  private resolveSlug(slug: string, explicit: boolean): string {
    const taken = (s: string) => this.store.products.some((p) => p.slug === s);
    if (explicit && taken(slug)) throw new ConflictException(`The slug "${slug}" is already used`);
    return uniqueSlug(slug, taken);
  }

  /** Updates kept variants, adds new ones (with opening stock) and removes the rest. */
  private async saveVariants(product: ProductRecord, input: ProductInput, actor: Actor) {
    const keep = new Set(input.variants.filter((v) => v.id).map((v) => v.id));
    this.store.variants = this.store.variants.filter((v) => v.productId !== product.id || keep.has(v.id));
    for (const [position, v] of input.variants.entries()) {
      const fields = {
        sku: v.sku,
        options: v.options,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        lowStockThreshold: v.lowStockThreshold,
        position,
        updatedAt: nowIso(),
      };
      const existing = v.id ? this.store.variants.find((x) => x.id === v.id) : undefined;
      if (existing) {
        Object.assign(existing, fields);
      } else {
        const record: VariantRecord = { id: newId('var'), productId: product.id, onHand: 0, ...fields };
        this.store.variants.push(record);
        await this.inventory.recordInitialStock(record.id, v.initialStock, actor);
      }
    }
  }

  /* ---------- Mapping ---------- */

  private product(id: string): ProductRecord {
    const p = this.store.products.find((x) => x.id === id);
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  private variants(p: ProductRecord): VariantRecord[] {
    return productVariants(this.store, p.id);
  }

  private categoriesOf(p: ProductRecord) {
    return p.categoryIds.map((id) => this.store.categories.find((c) => c.id === id)).filter((c) => c !== undefined);
  }

  /** Shown on the storefront if any of its categories is visible. */
  private isVisible(p: ProductRecord): boolean {
    return this.categoriesOf(p).some((c) => isCategoryVisible(this.store, c));
  }

  private minPrice(p: ProductRecord): number {
    return Math.min(...this.variants(p).map((v) => v.price));
  }

  private priceRange(p: ProductRecord) {
    const prices = this.variants(p).map((v) => v.price);
    const c = this.store.settings.currency;
    return { min: money(Math.min(...prices), c), max: money(Math.max(...prices), c) };
  }

  private toSummary(p: ProductRecord): ProductSummary {
    const variants = this.variants(p);
    const cheapest = variants.reduce((a, b) => (b.price < a.price ? b : a));
    const primary = this.store.categories.find((c) => c.id === p.primaryCategoryId)!;
    const c = this.store.settings.currency;
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      image: productImage(p),
      secondaryImage: p.images[1],
      price: money(cheapest.price, c),
      compareAtPrice: cheapest.compareAtPrice ? money(cheapest.compareAtPrice, c) : undefined,
      priceRange: this.priceRange(p),
      inStock: variants.some((v) => v.onHand > 0),
      hasVariants: p.options.length > 0,
      isFeatured: p.isFeatured,
      primaryCategory: categoryRef(primary),
    };
  }

  private toAdminSummary(p: ProductRecord): AdminProductSummary {
    const variants = this.variants(p);
    const totalStock = variants.reduce((s, v) => s + v.onHand, 0);
    const levels = variants.map((v) => stockLevel(v.onHand, v.lowStockThreshold));
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      isFeatured: p.isFeatured,
      image: productImage(p),
      priceRange: this.priceRange(p),
      totalStock,
      variantCount: variants.length,
      stockLevel: levels.includes('out_of_stock') && totalStock === 0 ? 'out_of_stock' : levels.some((l) => l !== 'in_stock') ? 'low_stock' : 'in_stock',
      categories: this.categoriesOf(p).map(categoryRef),
      updatedAt: p.updatedAt,
    };
  }

  private toAdmin(p: ProductRecord): AdminProduct {
    const c = this.store.settings.currency;
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      description: p.description,
      status: p.status,
      isFeatured: p.isFeatured,
      images: p.images,
      categories: this.categoriesOf(p).map(categoryRef),
      primaryCategoryId: p.primaryCategoryId,
      hasVariants: p.options.length > 0,
      options: p.options,
      variants: this.variants(p).map((v) => ({
        id: v.id,
        sku: v.sku,
        title: variantTitle(v),
        options: v.options,
        price: money(v.price, c),
        compareAtPrice: v.compareAtPrice ? money(v.compareAtPrice, c) : undefined,
        onHand: v.onHand,
        lowStockThreshold: v.lowStockThreshold,
        stockLevel: stockLevel(v.onHand, v.lowStockThreshold),
      })),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }
}
