import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  adjustStockSchema,
  inventoryListQuerySchema,
  stockMovementQuerySchema,
  updateLowStockThresholdSchema,
  type AdjustStockRequest,
  type InventoryListQuery,
  type SessionUser,
  type StockMovementQuery,
  type UpdateLowStockThresholdRequest,
} from '@zyvran/contracts';
import { CurrentUser, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { actorFromUser } from '../../../common/auth/request.js';
import { InventoryService } from '../services/inventory.service.js';

@StaffOnly()
@Controller('admin/inventory')
export class AdminInventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(@Query({ schema: inventoryListQuerySchema }) query: InventoryListQuery) {
    return this.inventory.list(query);
  }

  @Get('movements')
  movements(@Query({ schema: stockMovementQuerySchema }) query: StockMovementQuery) {
    return this.inventory.movements(query);
  }

  /** POST /admin/inventory/:variantId/adjust — manual stock change with a reason. */
  @Post(':variantId/adjust')
  adjust(
    @CurrentUser() user: SessionUser,
    @Param('variantId') variantId: string,
    @Body({ schema: adjustStockSchema }) body: AdjustStockRequest,
  ) {
    return this.inventory.adjust(variantId, body, actorFromUser(user));
  }

  @Patch(':variantId')
  setThreshold(@Param('variantId') variantId: string, @Body({ schema: updateLowStockThresholdSchema }) body: UpdateLowStockThresholdRequest) {
    return this.inventory.setLowStockThreshold(variantId, body.lowStockThreshold);
  }
}
