import type {
  AccountOrderListQuery,
  AddCartItemRequest,
  Address,
  AddressInput,
  Cart,
  CheckoutOptions,
  CheckoutQuote,
  CheckoutRequest,
  CheckoutResponse,
  CompleteMockPaymentRequest,
  CompleteMockPaymentResponse,
  MockGatewaySession,
  MockLoginRequest,
  OrderDetail,
  OrderSummary,
  Paginated,
  PaymentAction,
  RequestTrackingCodeRequest,
  RequestTrackingCodeResponse,
  RetryPaymentRequest,
  SessionResponse,
  SessionUser,
  TrackedOrderResponse,
  UpdateProfileRequest,
  VerifyTrackingCodeRequest,
} from '@zyvran/contracts';
import { api } from '../api';

/** Storefront endpoints: session, cart, checkout, orders, account. */
export const storefrontApi = api.injectEndpoints({
  endpoints: (build) => ({
    /* Session */
    getSession: build.query<SessionResponse, void>({
      query: () => 'auth/session',
      providesTags: ['Session'],
    }),
    mockLogin: build.mutation<SessionResponse, MockLoginRequest>({
      query: (body) => ({ url: 'auth/mock-login', method: 'POST', body }),
      invalidatesTags: ['Session', 'Cart', 'AccountOrders', 'Addresses', 'Checkout'],
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: 'auth/logout', method: 'POST' }),
      invalidatesTags: ['Session', 'Cart', 'AccountOrders', 'Addresses', 'Checkout'],
    }),

    /* Cart */
    getCart: build.query<Cart, void>({
      query: () => 'cart',
      providesTags: ['Cart'],
    }),
    addCartItem: build.mutation<Cart, AddCartItemRequest>({
      query: (body) => ({ url: 'cart/items', method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(storefrontApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),
    updateCartItem: build.mutation<Cart, { itemId: string; quantity: number }>({
      query: ({ itemId, quantity }) => ({ url: `cart/items/${itemId}`, method: 'PATCH', body: { quantity } }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(storefrontApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),
    removeCartItem: build.mutation<Cart, string>({
      query: (itemId) => ({ url: `cart/items/${itemId}`, method: 'DELETE' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(storefrontApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),

    /* Checkout */
    getCheckoutOptions: build.query<CheckoutOptions, void>({
      query: () => 'checkout/options',
      providesTags: ['Checkout'],
    }),
    getCheckoutQuote: build.query<CheckoutQuote, string>({
      query: (deliveryOptionId) => ({ url: 'checkout/quote', method: 'POST', body: { deliveryOptionId } }),
      providesTags: ['Cart'],
    }),
    placeOrder: build.mutation<CheckoutResponse, { body: CheckoutRequest; idempotencyKey: string }>({
      query: ({ body, idempotencyKey }) => ({ url: 'checkout', method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey } }),
      invalidatesTags: ['Cart', 'AccountOrders', 'Addresses'],
    }),
    retryPayment: build.mutation<{ payment: PaymentAction }, { orderNumber: string } & RetryPaymentRequest>({
      query: ({ orderNumber, ...body }) => ({ url: `orders/${orderNumber}/payments`, method: 'POST', body }),
    }),
    getMockGatewaySession: build.query<MockGatewaySession, string>({
      query: (paymentId) => `payments/mock-gateway/${paymentId}`,
    }),
    completeMockPayment: build.mutation<CompleteMockPaymentResponse, { paymentId: string } & CompleteMockPaymentRequest>({
      query: ({ paymentId, ...body }) => ({ url: `payments/mock-gateway/${paymentId}/complete`, method: 'POST', body }),
      invalidatesTags: ['Order', 'AccountOrders'],
    }),

    /* Orders */
    getAccountOrders: build.query<Paginated<OrderSummary>, Partial<AccountOrderListQuery> | void>({
      query: (params) => ({ url: 'me/orders', params: params ?? undefined }),
      providesTags: ['AccountOrders'],
    }),
    getAccountOrder: build.query<OrderDetail, string>({
      query: (orderNumber) => `me/orders/${orderNumber}`,
      providesTags: (_r, _e, n) => [{ type: 'Order', id: n }],
    }),
    cancelAccountOrder: build.mutation<OrderDetail, { orderNumber: string; reason?: string }>({
      query: ({ orderNumber, reason }) => ({ url: `me/orders/${orderNumber}/cancel`, method: 'POST', body: { reason } }),
      invalidatesTags: (_r, _e, a) => [{ type: 'Order', id: a.orderNumber }, 'AccountOrders'],
    }),
    getTrackedOrder: build.query<OrderDetail, { orderNumber: string; token: string }>({
      query: ({ orderNumber, token }) => ({ url: `orders/track/${orderNumber}`, params: { token } }),
      providesTags: (_r, _e, a) => [{ type: 'Order', id: a.orderNumber }],
    }),
    cancelTrackedOrder: build.mutation<OrderDetail, { orderNumber: string; token: string; reason?: string }>({
      query: ({ orderNumber, ...body }) => ({ url: `orders/track/${orderNumber}/cancel`, method: 'POST', body }),
      invalidatesTags: (_r, _e, a) => [{ type: 'Order', id: a.orderNumber }],
    }),
    requestTrackingCode: build.mutation<RequestTrackingCodeResponse, RequestTrackingCodeRequest>({
      query: (body) => ({ url: 'orders/track/request-code', method: 'POST', body }),
    }),
    verifyTrackingCode: build.mutation<TrackedOrderResponse, VerifyTrackingCodeRequest>({
      query: (body) => ({ url: 'orders/track/verify', method: 'POST', body }),
    }),

    /* Account */
    updateProfile: build.mutation<SessionUser, UpdateProfileRequest>({
      query: (body) => ({ url: 'me', method: 'PATCH', body }),
      invalidatesTags: ['Session'],
    }),
    getAddresses: build.query<Address[], void>({
      query: () => 'me/addresses',
      providesTags: ['Addresses'],
    }),
    saveAddress: build.mutation<Address, { id?: string; body: AddressInput }>({
      query: ({ id, body }) => (id ? { url: `me/addresses/${id}`, method: 'PUT', body } : { url: 'me/addresses', method: 'POST', body }),
      invalidatesTags: ['Addresses'],
    }),
    deleteAddress: build.mutation<void, string>({
      query: (id) => ({ url: `me/addresses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Addresses'],
    }),
  }),
});

export const {
  useGetSessionQuery,
  useMockLoginMutation,
  useLogoutMutation,
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useGetCheckoutOptionsQuery,
  useGetCheckoutQuoteQuery,
  usePlaceOrderMutation,
  useRetryPaymentMutation,
  useGetMockGatewaySessionQuery,
  useCompleteMockPaymentMutation,
  useGetAccountOrdersQuery,
  useGetAccountOrderQuery,
  useCancelAccountOrderMutation,
  useGetTrackedOrderQuery,
  useCancelTrackedOrderMutation,
  useRequestTrackingCodeMutation,
  useVerifyTrackingCodeMutation,
  useUpdateProfileMutation,
  useGetAddressesQuery,
  useSaveAddressMutation,
  useDeleteAddressMutation,
} = storefrontApi;
