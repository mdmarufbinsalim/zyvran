import type { ComponentType, ReactNode } from 'react';
import type {
  Address,
  AddressInput,
  Cart,
  CategoryDetail,
  CategoryNode,
  CategoryRef,
  CheckoutOptions,
  CheckoutQuote,
  CheckoutRequest,
  OrderDetail,
  OrderSummary,
  Paginated,
  ProductDetail,
  ProductListQuery,
  ProductListResponse,
  ProductSummary,
  PublicStoreSettings,
  SessionUser,
  UpdateProfileRequest,
} from '@zyvran/contracts';

/**
 * Every storefront template implements this contract (SPEC.md section 4).
 *
 * The app fetches data and performs actions; templates receive plain props and
 * callbacks. Templates never call the API or read the Redux store, and hold no
 * business rules. They may use next/link and next/navigation for URLs, and keep
 * their own UI state (open menus, selected variant, form fields).
 */

/** Result of an action callback. `fieldErrors` keys are dotted paths, e.g. "shippingAddress.phone". */
export interface ActionResult {
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface LayoutProps {
  settings: PublicStoreSettings;
  categories: CategoryNode[];
  cartCount: number;
  user: SessionUser | null;
  onSignOut: () => void;
  children: ReactNode;
}

export interface HomeViewProps {
  settings: PublicStoreSettings;
  categories: CategoryNode[];
  featured: ProductSummary[];
  newest: ProductSummary[];
}

export interface CatalogViewProps {
  /** null for search results and "all products". */
  category: CategoryDetail | null;
  query: ProductListQuery;
  results: ProductListResponse;
  /** Path the filters apply to, e.g. "/category/shirts" or "/search". */
  basePath: string;
}

export interface ProductViewProps {
  product: ProductDetail;
  breadcrumb: CategoryRef[];
  related: ProductSummary[];
  onAddToCart: (variantId: string, quantity: number) => Promise<ActionResult>;
}

export interface CartViewProps {
  cart: Cart | undefined;
  loading: boolean;
  /** Item being updated, to show progress on that row. */
  pendingItemId?: string;
  onUpdateQuantity: (itemId: string, quantity: number) => Promise<ActionResult>;
  onRemove: (itemId: string) => Promise<ActionResult>;
}

export interface CheckoutViewProps {
  cart: Cart;
  options: CheckoutOptions;
  user: SessionUser | null;
  savedAddresses: Address[];
  quote: CheckoutQuote | undefined;
  deliveryOptionId: string;
  onDeliveryChange: (id: string) => void;
  submitting: boolean;
  onSubmit: (request: CheckoutRequest) => Promise<ActionResult>;
}

export interface OrderViewProps {
  order: OrderDetail;
  /** Arrived straight from checkout or the payment page. */
  justPlaced: boolean;
  onCancel?: (reason?: string) => Promise<ActionResult>;
  onRetryPayment?: () => Promise<ActionResult>;
}

export interface TrackViewProps {
  onRequestCode: (orderNumber: string, contact: string) => Promise<ActionResult & { sentTo?: string; mockCode?: string }>;
  onVerify: (orderNumber: string, code: string) => Promise<ActionResult>;
}

export interface SignInViewProps {
  settings: PublicStoreSettings;
  googleHref: string;
  /** Mock only: quick sign-in as a demo role. */
  demoAccounts: { label: string; description: string; href: string }[];
}

export interface AccountViewProps {
  user: SessionUser;
  recentOrders: OrderSummary[];
  addresses: Address[];
  onUpdateProfile: (input: UpdateProfileRequest) => Promise<ActionResult>;
  onSaveAddress: (input: AddressInput, id?: string) => Promise<ActionResult>;
  onDeleteAddress: (id: string) => Promise<ActionResult>;
}

export interface OrderHistoryViewProps {
  orders: Paginated<OrderSummary> | undefined;
  loading: boolean;
}

export interface MessageViewProps {
  title: string;
  message?: string;
  action?: { label: string; href: string };
}

export interface StorefrontTemplate {
  id: string;
  name: string;
  Layout: ComponentType<LayoutProps>;
  HomeView: ComponentType<HomeViewProps>;
  CatalogView: ComponentType<CatalogViewProps>;
  ProductView: ComponentType<ProductViewProps>;
  CartView: ComponentType<CartViewProps>;
  CheckoutView: ComponentType<CheckoutViewProps>;
  OrderView: ComponentType<OrderViewProps>;
  TrackView: ComponentType<TrackViewProps>;
  SignInView: ComponentType<SignInViewProps>;
  AccountView: ComponentType<AccountViewProps>;
  OrderHistoryView: ComponentType<OrderHistoryViewProps>;
  MessageView: ComponentType<MessageViewProps>;
  /** Shown while a page's data loads. */
  LoadingView: ComponentType;
}
