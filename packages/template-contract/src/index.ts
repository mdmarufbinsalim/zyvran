import type { ComponentType, ReactNode } from 'react';

/**
 * Every storefront template implements this contract.
 * Templates receive plain props and callbacks only: they never call the API,
 * read the store, or hold business rules (see SPEC.md section 4).
 */

export interface StoreInfo {
  name: string;
  tagline?: string;
}

export interface LayoutProps {
  store: StoreInfo;
  children: ReactNode;
}

export interface HomeViewProps {
  store: StoreInfo;
  /** Slot the app fills with live content (e.g. system status on staging). */
  statusSlot?: ReactNode;
}

export interface StorefrontTemplate {
  id: string;
  name: string;
  Layout: ComponentType<LayoutProps>;
  HomeView: ComponentType<HomeViewProps>;
}
