import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  categoryInputSchema,
  moveCategorySchema,
  updateCategorySchema,
  type CategoryInput,
  type MoveCategoryRequest,
  type UpdateCategoryRequest,
} from '@zyvran/contracts';
import { StaffOnly } from '../../../common/auth/auth.decorators.js';
import { CategoriesService } from '../services/categories.service.js';

@StaffOnly()
@Controller('admin/categories')
export class AdminCategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  tree() {
    return this.categories.adminTree();
  }

  @Post()
  create(@Body({ schema: categoryInputSchema }) body: CategoryInput) {
    return this.categories.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body({ schema: updateCategorySchema }) body: UpdateCategoryRequest) {
    return this.categories.update(id, body);
  }

  /** POST /admin/categories/:id/move — change parent and/or position. */
  @Post(':id/move')
  @HttpCode(200)
  move(@Param('id') id: string, @Body({ schema: moveCategorySchema }) body: MoveCategoryRequest) {
    return this.categories.move(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.categories.remove(id);
  }
}
