import type { Metadata } from 'next';
import type { CategoryDetail, ProductListResponse } from '@zyvran/contracts';
import { parseCatalogQuery } from '@/lib/catalog-query';
import { serverGet } from '@/lib/server-api';
import { template } from '@/template';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await serverGet<CategoryDetail>(`categories/${slug}`);
  return { title: category.name, description: category.description };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = parseCatalogQuery(await searchParams, { category: slug });
  const [category, results] = await Promise.all([
    serverGet<CategoryDetail>(`categories/${slug}`),
    serverGet<ProductListResponse>('products', query),
  ]);
  const { CatalogView } = template;
  return <CatalogView category={category} query={query} results={results} basePath={`/category/${slug}`} />;
}
