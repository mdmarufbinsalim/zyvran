import { Controller, Get, Param, Query } from '@nestjs/common';
import { productListQuerySchema, type ProductDetail, type ProductListQuery, type ProductListResponse } from '@zyvran/contracts';
import { ProductsService } from '../services/products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  /** GET /products?category=&q=&sort=&minPrice=&maxPrice=&inStock=&featured=&page=&limit= */
  @Get()
  list(@Query({ schema: productListQuerySchema }) query: ProductListQuery): Promise<ProductListResponse> {
    return this.products.list(query);
  }

  @Get(':slug')
  get(@Param('slug') slug: string): Promise<ProductDetail> {
    return this.products.getBySlug(slug);
  }
}
