import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Category, CategoryDetail, CategoryInput, CategoryNode, MoveCategoryRequest, UpdateCategoryRequest } from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { slugify, uniqueSlug } from '../../../common/utils/text.js';
import { nowIso } from '../../../common/utils/time.js';
import { ancestors, categoryRef, isCategoryVisible, subtreeIds } from '../../../mock/helpers/catalog.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { CategoryRecord } from '../../../mock/mock-data.types.js';
import { CategoriesService } from './categories.service.js';

@Injectable()
export class MockCategoriesService extends CategoriesService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async tree(): Promise<CategoryNode[]> {
    return this.buildTree(null, true);
  }

  async getBySlug(slug: string): Promise<CategoryDetail> {
    const c = this.store.categories.find((x) => x.slug === slug);
    if (!c || !isCategoryVisible(this.store, c)) throw new NotFoundException('Category not found');
    return {
      ...this.toCategory(c, true),
      breadcrumb: ancestors(this.store, c).map(categoryRef),
      children: this.children(c.id)
        .filter((x) => x.isActive)
        .map((x) => this.toCategory(x, true)),
    };
  }

  async adminTree(): Promise<CategoryNode[]> {
    return this.buildTree(null, false);
  }

  async create(input: CategoryInput): Promise<Category> {
    if (input.parentId) this.category(input.parentId);
    const slug = this.resolveSlug(input.slug ?? slugify(input.name), input.slug !== undefined);
    const record: CategoryRecord = {
      id: newId('cat'),
      name: input.name,
      slug,
      description: input.description,
      image: this.image(input.imageKey),
      parentId: input.parentId,
      sortOrder: this.children(input.parentId).length,
      isActive: input.isActive,
      createdAt: nowIso(),
    };
    this.store.categories.push(record);
    return this.toCategory(record, false);
  }

  async update(id: string, input: UpdateCategoryRequest): Promise<Category> {
    const c = this.category(id);
    if (input.slug && input.slug !== c.slug) c.slug = this.resolveSlug(input.slug, true);
    if (input.name !== undefined) c.name = input.name;
    if (input.description !== undefined) c.description = input.description;
    if (input.isActive !== undefined) c.isActive = input.isActive;
    if (input.imageKey !== undefined) c.image = this.image(input.imageKey);
    return this.toCategory(c, false);
  }

  async move(id: string, input: MoveCategoryRequest): Promise<Category> {
    const c = this.category(id);
    if (input.parentId) {
      this.category(input.parentId);
      if (subtreeIds(this.store, id).has(input.parentId)) {
        throw new BadRequestException('A category cannot be moved inside itself or its own subcategories');
      }
    }
    const siblings = this.children(input.parentId).filter((x) => x.id !== id);
    const position = Math.min(input.position ?? siblings.length, siblings.length);
    siblings.splice(position, 0, c);
    c.parentId = input.parentId;
    siblings.forEach((s, i) => (s.sortOrder = i));
    return this.toCategory(c, false);
  }

  async remove(id: string): Promise<void> {
    const c = this.category(id);
    if (this.children(id).length) throw new ConflictException('Move or delete its subcategories first');
    if (this.store.products.some((p) => p.categoryIds.includes(id))) {
      throw new ConflictException('Products are still in this category. Move them first, or make the category inactive');
    }
    this.store.categories = this.store.categories.filter((x) => x !== c);
    this.children(c.parentId).forEach((s, i) => (s.sortOrder = i));
  }

  /* ---------- Helpers ---------- */

  private category(id: string): CategoryRecord {
    const c = this.store.categories.find((x) => x.id === id);
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  private children(parentId: string | null): CategoryRecord[] {
    return this.store.categories.filter((c) => c.parentId === parentId).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  private buildTree(parentId: string | null, storefront: boolean): CategoryNode[] {
    return this.children(parentId)
      .filter((c) => !storefront || c.isActive)
      .map((c) => ({ ...this.toCategory(c, storefront), children: this.buildTree(c.id, storefront) }));
  }

  private resolveSlug(slug: string, explicit: boolean): string {
    const taken = (s: string) => this.store.categories.some((c) => c.slug === s);
    if (explicit && taken(slug)) throw new ConflictException(`The slug "${slug}" is already used`);
    return uniqueSlug(slug, taken);
  }

  private image(key: string | undefined) {
    if (!key) return undefined;
    const media = this.store.media.find((m) => m.key === key && m.status === 'confirmed');
    if (!media) throw new BadRequestException('Image not found. Upload it first');
    return { key: media.key, url: media.url, alt: media.alt };
  }

  /** productCount covers the whole subtree. Storefront counts active products only. */
  private toCategory(c: CategoryRecord, storefront: boolean): Category {
    const ids = subtreeIds(this.store, c.id);
    const productCount = this.store.products.filter(
      (p) => (storefront ? p.status === 'active' : p.status !== 'archived') && p.categoryIds.some((id) => ids.has(id)),
    ).length;
    return {
      ...categoryRef(c),
      description: c.description,
      image: c.image,
      parentId: c.parentId,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      productCount,
    };
  }
}
