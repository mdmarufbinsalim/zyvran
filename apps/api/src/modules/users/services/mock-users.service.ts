import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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
import { newId } from '../../../common/utils/ids.js';
import { money } from '../../../common/utils/money.js';
import { paginate } from '../../../common/utils/pagination.js';
import { includesText } from '../../../common/utils/text.js';
import { nowIso } from '../../../common/utils/time.js';
import { toOrderSummary } from '../../../mock/helpers/orders.js';
import { toSessionUser } from '../../../mock/helpers/users.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { AddressRecord, UserRecord } from '../../../mock/mock-data.types.js';
import { UsersService } from './users.service.js';

@Injectable()
export class MockUsersService extends UsersService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  /* ---------- Profile ---------- */

  async getProfile(userId: string): Promise<SessionUser> {
    return toSessionUser(this.user(userId));
  }

  async updateProfile(userId: string, input: UpdateProfileRequest): Promise<SessionUser> {
    const user = this.user(userId);
    if (input.name) user.name = input.name;
    if (input.phone && input.phone !== user.phone) {
      user.phone = input.phone;
      // A new number needs verifying before SMS notices go to it.
      user.phoneVerified = false;
    }
    return toSessionUser(user);
  }

  /* ---------- Addresses ---------- */

  async listAddresses(userId: string): Promise<Address[]> {
    return this.store.addresses
      .filter((a) => a.userId === userId)
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      .map(this.toAddress);
  }

  async createAddress(userId: string, input: AddressInput): Promise<Address> {
    const existing = this.store.addresses.filter((a) => a.userId === userId);
    if (existing.length >= 10) throw new BadRequestException('You can save up to 10 addresses');
    const isDefault = input.isDefault ?? existing.length === 0;
    if (isDefault) existing.forEach((a) => (a.isDefault = false));
    const record: AddressRecord = { ...input, id: newId('adr'), userId, isDefault };
    this.store.addresses.push(record);
    return this.toAddress(record);
  }

  async updateAddress(userId: string, addressId: string, input: AddressInput): Promise<Address> {
    const record = this.address(userId, addressId);
    if (input.isDefault) this.store.addresses.filter((a) => a.userId === userId).forEach((a) => (a.isDefault = false));
    Object.assign(record, { ...input, isDefault: input.isDefault ?? record.isDefault });
    return this.toAddress(record);
  }

  async deleteAddress(userId: string, addressId: string): Promise<void> {
    const record = this.address(userId, addressId);
    this.store.addresses = this.store.addresses.filter((a) => a !== record);
    if (record.isDefault) {
      const next = this.store.addresses.find((a) => a.userId === userId);
      if (next) next.isDefault = true;
    }
  }

  /* ---------- Admin: customers ---------- */

  async listCustomers(q: CustomerListQuery): Promise<Paginated<CustomerSummary>> {
    const items = this.store.users
      .filter((u) => u.role === 'customer')
      .filter((u) => !q.status || u.status === q.status)
      .filter((u) => !q.q || includesText([u.name, u.email, u.phone], q.q))
      .map((u) => this.toCustomerSummary(u))
      .sort((a, b) => (b.lastOrderAt ?? b.createdAt).localeCompare(a.lastOrderAt ?? a.createdAt));
    return paginate(items, q);
  }

  async getCustomer(id: string): Promise<CustomerDetail> {
    const user = this.user(id);
    if (user.role !== 'customer') throw new NotFoundException('Customer not found');
    return {
      ...this.toCustomerSummary(user),
      addresses: await this.listAddresses(id),
      recentOrders: this.ordersOf(id)
        .slice(0, 10)
        .map((o) => toOrderSummary(this.store, o)),
    };
  }

  async updateCustomer(id: string, input: UpdateCustomerRequest): Promise<CustomerSummary> {
    const user = this.user(id);
    if (user.role !== 'customer') throw new NotFoundException('Customer not found');
    user.status = input.status;
    return this.toCustomerSummary(user);
  }

  /* ---------- Admin: staff ---------- */

  async listStaff(): Promise<StaffMember[]> {
    return this.store.users.filter((u) => u.role !== 'customer').map(this.toStaff);
  }

  async inviteStaff(input: InviteStaffRequest): Promise<StaffMember> {
    let user = this.store.users.find((u) => u.email === input.email);
    if (user && user.role !== 'customer') throw new ConflictException('This person is already on the team');
    if (user) {
      user.role = input.role;
    } else {
      // They become staff the first time they sign in with Google using this email.
      user = {
        id: newId('usr'),
        name: input.name ?? input.email.split('@')[0],
        email: input.email,
        phoneVerified: false,
        role: input.role,
        status: 'active',
        createdAt: nowIso(),
      };
      this.store.users.push(user);
    }
    return this.toStaff(user);
  }

  async updateStaff(actorId: string, id: string, input: UpdateStaffRequest): Promise<StaffMember> {
    const user = this.staffMember(id);
    if (id === actorId) throw new BadRequestException('You cannot change your own role');
    if (user.role === 'admin' && input.role !== 'admin') this.assertAnotherAdmin(id);
    user.role = input.role;
    return this.toStaff(user);
  }

  async removeStaff(actorId: string, id: string): Promise<void> {
    const user = this.staffMember(id);
    if (id === actorId) throw new BadRequestException('You cannot remove yourself');
    if (user.role === 'admin') this.assertAnotherAdmin(id);
    // Removing from the team keeps the account as a customer.
    user.role = 'customer';
  }

  /* ---------- Helpers ---------- */

  private user(id: string): UserRecord {
    const user = this.store.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private staffMember(id: string): UserRecord {
    const user = this.user(id);
    if (user.role === 'customer') throw new NotFoundException('Staff member not found');
    return user;
  }

  private assertAnotherAdmin(exceptId: string) {
    if (!this.store.users.some((u) => u.role === 'admin' && u.id !== exceptId)) {
      throw new BadRequestException('The store needs at least one admin');
    }
  }

  private address(userId: string, id: string): AddressRecord {
    const a = this.store.addresses.find((x) => x.id === id && x.userId === userId);
    if (!a) throw new NotFoundException('Address not found');
    return a;
  }

  private ordersOf(userId: string) {
    return this.store.orders.filter((o) => o.userId === userId).sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  }

  private toCustomerSummary(u: UserRecord): CustomerSummary {
    const orders = this.ordersOf(u.id);
    const spent = orders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      status: u.status,
      orderCount: orders.length,
      totalSpent: money(spent, this.store.settings.currency),
      createdAt: u.createdAt,
      lastOrderAt: orders[0]?.placedAt,
    };
  }

  private toAddress = ({ userId: _u, ...a }: AddressRecord): Address => a;

  private toStaff = (u: UserRecord): StaffMember => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role === 'admin' ? 'admin' : 'staff',
    createdAt: u.createdAt,
    lastActiveAt: u.lastActiveAt,
  });
}
