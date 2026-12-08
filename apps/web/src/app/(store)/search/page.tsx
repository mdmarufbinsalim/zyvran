import type { Metadata } from 'next';
import type { ProductListResponse } from '@zyvran/contracts';
import { parseCatalogQuery } from '@/lib/catalog-query';
import { serverGet } from '@/lib/server-api';
import { template } from '@/template';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: q ? `Search: ${q}` : 'All products' };
}

export default async function SearchPage({ searchParams }: Props) {
  const query = parseCatalogQuery(await searchParams);
  const results = await serverGet<ProductListResponse>('products', query);
  const { CatalogView } = template;
  return <CatalogView category={null} query={query} results={results} basePath="/search" />;
}
