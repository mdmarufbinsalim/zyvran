import type { StorefrontTemplate } from '@zyvran/template-contract';
import { AccountView } from './views/account-view';
import { CartView } from './views/cart-view';
import { CatalogView } from './views/catalog-view';
import { CheckoutView } from './views/checkout-view';
import { HomeView } from './views/home-view';
import { Layout } from './views/layout';
import { LoadingView, MessageView } from './views/message-view';
import { OrderHistoryView } from './views/order-history-view';
import { OrderView } from './views/order-view';
import { ProductView } from './views/product-view';
import { SignInView } from './views/sign-in-view';
import { TrackView } from './views/track-view';

export const template: StorefrontTemplate = {
  id: 'default',
  name: 'Zyvran Default',
  Layout,
  HomeView,
  CatalogView,
  ProductView,
  CartView,
  CheckoutView,
  OrderView,
  TrackView,
  SignInView,
  AccountView,
  OrderHistoryView,
  MessageView,
  LoadingView,
};

export default template;
