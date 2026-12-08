import { Controller, Get, Param } from '@nestjs/common';
import type { CategoryDetail, CategoryNode } from '@zyvran/contracts';
import { CategoriesService } from '../services/categories.service.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  /** GET /categories — the active category tree. */
  @Get()
  tree(): Promise<CategoryNode[]> {
    return this.categories.tree();
  }

  /** GET /categories/:slug — one category with breadcrumb and children. */
  @Get(':slug')
  get(@Param('slug') slug: string): Promise<CategoryDetail> {
    return this.categories.getBySlug(slug);
  }
}
