import type {
  AddOrderNoteRequest,
  AdjustStockRequest,
  AdminCancelOrderRequest,
  AdminDashboard,
  AdminOrderDetail,
  AdminOrderListQuery,
  AdminPaymentProvider,
  AdminProduct,
  AdminProductListQuery,
  AdminProductSummary,
  Category,
  CategoryInput,
  CategoryNode,
  ConfirmUploadRequest,
  CreateShipmentRequest,
  CreateUploadUrlRequest,
  CustomerDetail,
  CustomerListQuery,
  CustomerSummary,
  ImageRef,
  InventoryItem,
  InventoryListQuery,
  InviteStaffRequest,
  MarkPaidRequest,
  MoveCategoryRequest,
  NotificationLogEntry,
  NotificationLogQuery,
  NotificationProvider,
  NotificationTemplate,
  NotificationTemplateQuery,
  OrderSummary,
  Paginated,
  ProductInput,
  StaffMember,
  StockMovement,
  StockMovementQuery,
  StoreSettings,
  UpdateCategoryRequest,
  UpdateNotificationProviderRequest,
  UpdateNotificationTemplateRequest,
  UpdateOrderStatusRequest,
  UpdatePaymentProviderRequest,
  UpdateRefundStatusRequest,
  UpdateStoreSettingsRequest,
  UploadUrlResponse,
} from '@zyvran/contracts';
import { api } from '../api';

type Query<T> = Partial<T> | void;
const params = <T>(q: Query<T>) => (q ? Object.fromEntries(Object.entries(q).filter(([, v]) => v !== undefined && v !== '')) : undefined);

const orderTags = (id: string) => [{ type: 'AdminOrders' as const, id }, { type: 'AdminOrders' as const, id: 'LIST' }, 'AdminDashboard' as const, 'Inventory' as const];

/** Admin panel endpoints (staff and admin roles). */
export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    getDashboard: build.query<AdminDashboard, void>({
      query: () => 'admin/dashboard',
      providesTags: ['AdminDashboard'],
    }),

    /* Orders */
    getAdminOrders: build.query<Paginated<OrderSummary>, Query<AdminOrderListQuery>>({
      query: (q) => ({ url: 'admin/orders', params: params(q) }),
      providesTags: [{ type: 'AdminOrders', id: 'LIST' }],
    }),
    getAdminOrder: build.query<AdminOrderDetail, string>({
      query: (id) => `admin/orders/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'AdminOrders', id }],
    }),
    updateOrderStatus: build.mutation<AdminOrderDetail, { id: string } & UpdateOrderStatusRequest>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/status`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => orderTags(a.id),
    }),
    cancelOrder: build.mutation<AdminOrderDetail, { id: string } & AdminCancelOrderRequest>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/cancel`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => orderTags(a.id),
    }),
    shipOrder: build.mutation<AdminOrderDetail, { id: string } & CreateShipmentRequest>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/shipment`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => orderTags(a.id),
    }),
    markOrderPaid: build.mutation<AdminOrderDetail, { id: string } & MarkPaidRequest>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/mark-paid`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => orderTags(a.id),
    }),
    updateRefund: build.mutation<AdminOrderDetail, { id: string } & UpdateRefundStatusRequest>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/refund`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => orderTags(a.id),
    }),
    addOrderNote: build.mutation<AdminOrderDetail, { id: string } & Partial<AddOrderNoteRequest> & { message: string }>({
      query: ({ id, ...body }) => ({ url: `admin/orders/${id}/notes`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => [{ type: 'AdminOrders', id: a.id }],
    }),

    /* Products */
    getAdminProducts: build.query<Paginated<AdminProductSummary>, Query<AdminProductListQuery>>({
      query: (q) => ({ url: 'admin/products', params: params(q) }),
      providesTags: [{ type: 'AdminProducts', id: 'LIST' }],
    }),
    getAdminProduct: build.query<AdminProduct, string>({
      query: (id) => `admin/products/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'AdminProducts', id }],
    }),
    saveProduct: build.mutation<AdminProduct, { id?: string; body: ProductInput }>({
      query: ({ id, body }) => (id ? { url: `admin/products/${id}`, method: 'PUT', body } : { url: 'admin/products', method: 'POST', body }),
      invalidatesTags: (r) => [{ type: 'AdminProducts', id: 'LIST' }, { type: 'AdminProducts', id: r?.id }, 'Inventory', 'AdminCategories', 'AdminDashboard'],
    }),
    deleteProduct: build.mutation<void, string>({
      query: (id) => ({ url: `admin/products/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'AdminProducts', id: 'LIST' }, 'Inventory', 'AdminCategories'],
    }),

    /* Categories */
    getAdminCategories: build.query<CategoryNode[], void>({
      query: () => 'admin/categories',
      providesTags: ['AdminCategories'],
    }),
    createCategory: build.mutation<Category, CategoryInput>({
      query: (body) => ({ url: 'admin/categories', method: 'POST', body }),
      invalidatesTags: ['AdminCategories'],
    }),
    updateCategory: build.mutation<Category, { id: string } & UpdateCategoryRequest>({
      query: ({ id, ...body }) => ({ url: `admin/categories/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['AdminCategories'],
    }),
    moveCategory: build.mutation<Category, { id: string } & MoveCategoryRequest>({
      query: ({ id, ...body }) => ({ url: `admin/categories/${id}/move`, method: 'POST', body }),
      invalidatesTags: ['AdminCategories'],
    }),
    deleteCategory: build.mutation<void, string>({
      query: (id) => ({ url: `admin/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminCategories'],
    }),

    /* Inventory */
    getInventory: build.query<Paginated<InventoryItem>, Query<InventoryListQuery>>({
      query: (q) => ({ url: 'admin/inventory', params: params(q) }),
      providesTags: ['Inventory'],
    }),
    getStockMovements: build.query<Paginated<StockMovement>, Query<StockMovementQuery>>({
      query: (q) => ({ url: 'admin/inventory/movements', params: params(q) }),
      providesTags: ['Inventory'],
    }),
    adjustStock: build.mutation<InventoryItem, { variantId: string } & AdjustStockRequest>({
      query: ({ variantId, ...body }) => ({ url: `admin/inventory/${variantId}/adjust`, method: 'POST', body }),
      invalidatesTags: ['Inventory', 'AdminDashboard', { type: 'AdminProducts', id: 'LIST' }],
    }),
    setLowStockThreshold: build.mutation<InventoryItem, { variantId: string; lowStockThreshold: number }>({
      query: ({ variantId, ...body }) => ({ url: `admin/inventory/${variantId}`, method: 'PATCH', body }),
      invalidatesTags: ['Inventory', 'AdminDashboard'],
    }),

    /* Payments */
    getPaymentProviders: build.query<AdminPaymentProvider[], void>({
      query: () => 'admin/payment-providers',
      providesTags: ['PaymentProviders'],
    }),
    updatePaymentProvider: build.mutation<AdminPaymentProvider, { code: string } & UpdatePaymentProviderRequest>({
      query: ({ code, ...body }) => ({ url: `admin/payment-providers/${code}`, method: 'PATCH', body }),
      invalidatesTags: ['PaymentProviders', 'Checkout'],
    }),

    /* Settings */
    getAdminSettings: build.query<StoreSettings, void>({
      query: () => 'admin/settings',
      providesTags: ['Settings'],
    }),
    updateSettings: build.mutation<StoreSettings, UpdateStoreSettingsRequest>({
      query: (body) => ({ url: 'admin/settings', method: 'PATCH', body }),
      invalidatesTags: ['Settings', 'Checkout'],
    }),

    /* Customers & staff */
    getCustomers: build.query<Paginated<CustomerSummary>, Query<CustomerListQuery>>({
      query: (q) => ({ url: 'admin/customers', params: params(q) }),
      providesTags: ['Customers'],
    }),
    getCustomer: build.query<CustomerDetail, string>({
      query: (id) => `admin/customers/${id}`,
      providesTags: ['Customers'],
    }),
    updateCustomer: build.mutation<CustomerSummary, { id: string; status: 'active' | 'blocked' }>({
      query: ({ id, ...body }) => ({ url: `admin/customers/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Customers'],
    }),
    getStaff: build.query<StaffMember[], void>({
      query: () => 'admin/staff',
      providesTags: ['Staff'],
    }),
    inviteStaff: build.mutation<StaffMember, InviteStaffRequest>({
      query: (body) => ({ url: 'admin/staff', method: 'POST', body }),
      invalidatesTags: ['Staff'],
    }),
    updateStaff: build.mutation<StaffMember, { id: string; role: 'staff' | 'admin' }>({
      query: ({ id, ...body }) => ({ url: `admin/staff/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Staff'],
    }),
    removeStaff: build.mutation<void, string>({
      query: (id) => ({ url: `admin/staff/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Staff'],
    }),

    /* Notifications */
    getNotificationProviders: build.query<NotificationProvider[], void>({
      query: () => 'admin/notifications/providers',
      providesTags: ['Notifications'],
    }),
    updateNotificationProvider: build.mutation<NotificationProvider, { channel: string } & UpdateNotificationProviderRequest>({
      query: ({ channel, ...body }) => ({ url: `admin/notifications/providers/${channel}`, method: 'PATCH', body }),
      invalidatesTags: ['Notifications'],
    }),
    getNotificationTemplates: build.query<NotificationTemplate[], Query<NotificationTemplateQuery>>({
      query: (q) => ({ url: 'admin/notifications/templates', params: params(q) }),
      providesTags: ['Notifications'],
    }),
    updateNotificationTemplate: build.mutation<NotificationTemplate, { id: string } & UpdateNotificationTemplateRequest>({
      query: ({ id, ...body }) => ({ url: `admin/notifications/templates/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Notifications'],
    }),
    getNotificationLog: build.query<Paginated<NotificationLogEntry>, Query<NotificationLogQuery>>({
      query: (q) => ({ url: 'admin/notifications/log', params: params(q) }),
      providesTags: ['Notifications'],
    }),

    /* Media */
    createUploadUrl: build.mutation<UploadUrlResponse, CreateUploadUrlRequest>({
      query: (body) => ({ url: 'admin/media/upload-url', method: 'POST', body }),
    }),
    confirmUpload: build.mutation<ImageRef, ConfirmUploadRequest>({
      query: (body) => ({ url: 'admin/media/confirm', method: 'POST', body }),
    }),
  }),
});

export const {
  useGetDashboardQuery,
  useGetAdminOrdersQuery,
  useGetAdminOrderQuery,
  useUpdateOrderStatusMutation,
  useCancelOrderMutation,
  useShipOrderMutation,
  useMarkOrderPaidMutation,
  useUpdateRefundMutation,
  useAddOrderNoteMutation,
  useGetAdminProductsQuery,
  useGetAdminProductQuery,
  useSaveProductMutation,
  useDeleteProductMutation,
  useGetAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useMoveCategoryMutation,
  useDeleteCategoryMutation,
  useGetInventoryQuery,
  useGetStockMovementsQuery,
  useAdjustStockMutation,
  useSetLowStockThresholdMutation,
  useGetPaymentProvidersQuery,
  useUpdatePaymentProviderMutation,
  useGetAdminSettingsQuery,
  useUpdateSettingsMutation,
  useGetCustomersQuery,
  useGetCustomerQuery,
  useUpdateCustomerMutation,
  useGetStaffQuery,
  useInviteStaffMutation,
  useUpdateStaffMutation,
  useRemoveStaffMutation,
  useGetNotificationProvidersQuery,
  useUpdateNotificationProviderMutation,
  useGetNotificationTemplatesQuery,
  useUpdateNotificationTemplateMutation,
  useGetNotificationLogQuery,
  useCreateUploadUrlMutation,
  useConfirmUploadMutation,
} = adminApi;
