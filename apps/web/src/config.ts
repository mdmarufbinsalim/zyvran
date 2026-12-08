import type { StoreInfo } from '@zyvran/template-contract';

export const storeInfo: StoreInfo = {
  name: process.env.NEXT_PUBLIC_STORE_NAME ?? 'Zyvran',
  tagline: 'Everything you need, delivered across Bangladesh.',
};
