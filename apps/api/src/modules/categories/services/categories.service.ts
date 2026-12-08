import type { Category, CategoryDetail, CategoryInput, CategoryNode, MoveCategoryRequest, UpdateCategoryRequest } from '@zyvran/contracts';

/** Category tree of any depth (SPEC.md section 6.1). */
export abstract class CategoriesService {
  /** Storefront: active categories only. */
  abstract tree(): Promise<CategoryNode[]>;
  abstract getBySlug(slug: string): Promise<CategoryDetail>;

  /** Admin: every category, including inactive ones. */
  abstract adminTree(): Promise<CategoryNode[]>;
  abstract create(input: CategoryInput): Promise<Category>;
  abstract update(id: string, input: UpdateCategoryRequest): Promise<Category>;
  abstract move(id: string, input: MoveCategoryRequest): Promise<Category>;
  abstract remove(id: string): Promise<void>;
}
