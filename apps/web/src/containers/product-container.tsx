'use client';

import type { CategoryRef, ProductDetail, ProductSummary } from '@zyvran/contracts';
import { useAddCartItemMutation } from '@zyvran/api-client';
import { toResult } from '@/lib/actions';
import { template } from '@/template';

export function ProductContainer({ product, breadcrumb, related }: { product: ProductDetail; breadcrumb: CategoryRef[]; related: ProductSummary[] }) {
  const [addItem] = useAddCartItemMutation();
  const { ProductView } = template;
  return (
    <ProductView
      product={product}
      breadcrumb={breadcrumb}
      related={related}
      onAddToCart={(variantId, quantity) => toResult(() => addItem({ variantId, quantity }).unwrap())}
    />
  );
}
