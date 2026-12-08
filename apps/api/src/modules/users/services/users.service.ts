import type {
  Address,
  AddressInput,
  CustomerDetail,
  CustomerListQuery,
  CustomerSummary,
  InviteStaffRequest,
  Paginated,
  SessionUser,
  StaffMember,
  UpdateCustomerRequest,
  UpdateProfileRequest,
  UpdateStaffRequest,
} from '@zyvran/contracts';

/** Accounts: the customer's own profile and addresses, and admin views of customers and staff. */
export abstract class UsersService {
  abstract getProfile(userId: string): Promise<SessionUser>;
  abstract updateProfile(userId: string, input: UpdateProfileRequest): Promise<SessionUser>;

  abstract listAddresses(userId: string): Promise<Address[]>;
  abstract createAddress(userId: string, input: AddressInput): Promise<Address>;
  abstract updateAddress(userId: string, addressId: string, input: AddressInput): Promise<Address>;
  abstract deleteAddress(userId: string, addressId: string): Promise<void>;

  abstract listCustomers(query: CustomerListQuery): Promise<Paginated<CustomerSummary>>;
  abstract getCustomer(id: string): Promise<CustomerDetail>;
  abstract updateCustomer(id: string, input: UpdateCustomerRequest): Promise<CustomerSummary>;

  abstract listStaff(): Promise<StaffMember[]>;
  abstract inviteStaff(input: InviteStaffRequest): Promise<StaffMember>;
  abstract updateStaff(actorId: string, id: string, input: UpdateStaffRequest): Promise<StaffMember>;
  abstract removeStaff(actorId: string, id: string): Promise<void>;
}
