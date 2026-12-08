import type { StorefrontTemplate } from '@zyvran/template-contract';
import { HomeView } from './HomeView';
import { Layout } from './Layout';

export const template: StorefrontTemplate = {
  id: 'default',
  name: 'Default',
  Layout,
  HomeView,
};

export default template;
