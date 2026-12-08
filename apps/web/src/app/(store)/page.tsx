import type { ProductListResponse } from '@zyvran/contracts';
import { getCategories, getSettings, serverGet } from '@/lib/server-api';
import { template } from '@/template';

export default async function HomePage() {
  const [settings, categories, featured, newest] = await Promise.all([
    getSettings(),
    getCategories(),
    serverGet<ProductListResponse>('products', { featured: true, limit: 8 }),
    serverGet<ProductListResponse>('products', { sort: 'newest', limit: 10 }),
  ]);
  const { HomeView } = template;
  return <HomeView settings={settings} categories={categories} featured={featured.items} newest={newest.items} />;
}
