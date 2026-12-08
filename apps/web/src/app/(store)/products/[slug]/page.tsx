import type { Metadata } from 'next';
import type { CategoryDetail, ProductDetail, ProductListResponse } from '@zyvran/contracts';
import { ProductContainer } from '@/containers/product-container';
import { serverGet } from '@/lib/server-api';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await serverGet<ProductDetail>(`products/${slug}`);
  return { title: product.title, description: product.description.replace(/<[^>]+>/g, '').slice(0, 160) };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await serverGet<ProductDetail>(`products/${slug}`);
  const [category, related] = await Promise.all([
    serverGet<CategoryDetail>(`categories/${product.primaryCategory.slug}`),
    serverGet<ProductListResponse>('products', { category: product.primaryCategory.slug, limit: 5 }),
  ]);
  const breadcrumb = [...category.breadcrumb, { id: category.id, name: category.name, slug: category.slug }];
  return <ProductContainer product={product} breadcrumb={breadcrumb} related={related.items.filter((p) => p.id !== product.id)} />;
}
