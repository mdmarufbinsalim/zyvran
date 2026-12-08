'use client';

import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@zyvran/api-client';

export function StoreProvider({ children }: { children: ReactNode }) {
  // One store per browser session; never shared between server requests.
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
