import type { MockDataStore } from '../mock-data.store.js';
import type { UserRecord } from '../mock-data.types.js';

export const DEMO_USER_IDS = {
  admin: 'usr_admin',
  staff: 'usr_staff',
  customer: 'usr_customer',
} as const;

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const avatar = (seed: string) => `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}`;

export function seedUsers(store: MockDataStore) {
  const users: UserRecord[] = [
    { id: DEMO_USER_IDS.admin, name: 'Admin Demo', email: 'admin@zyvran.test', phoneVerified: false, role: 'admin', status: 'active', createdAt: daysAgo(120) },
    { id: DEMO_USER_IDS.staff, name: 'Staff Demo', email: 'staff@zyvran.test', phoneVerified: false, role: 'staff', status: 'active', createdAt: daysAgo(90) },
    { id: DEMO_USER_IDS.customer, name: 'Rahim Uddin', email: 'customer@zyvran.test', phone: '+8801711000001', phoneVerified: true, role: 'customer', status: 'active', createdAt: daysAgo(60) },
  ];
  const customers: [string, string, string | undefined][] = [
    ['Nusrat Jahan', 'nusrat@example.test', '+8801812000002'],
    ['Tanvir Ahmed', 'tanvir@example.test', '+8801913000003'],
    ['Farhana Akter', 'farhana@example.test', undefined],
    ['Sakib Hasan', 'sakib@example.test', '+8801614000005'],
    ['Mitu Rahman', 'mitu@example.test', '+8801515000006'],
    ['Arif Chowdhury', 'arif@example.test', undefined],
    ['Sharmin Sultana', 'sharmin@example.test', '+8801716000008'],
    ['Imran Kabir', 'imran@example.test', '+8801317000009'],
  ];
  customers.forEach(([name, email, phone], i) => {
    users.push({
      id: `usr_c${i + 1}`,
      name,
      email,
      phone,
      phoneVerified: Boolean(phone),
      role: 'customer',
      status: i === 5 ? 'blocked' : 'active',
      createdAt: daysAgo(55 - i * 5),
    });
  });
  store.users = users.map((u) => ({ ...u, avatarUrl: avatar(u.name), lastActiveAt: daysAgo(1) }));

  store.addresses = [
    {
      id: 'adr_home',
      userId: DEMO_USER_IDS.customer,
      label: 'Home',
      fullName: 'Rahim Uddin',
      phone: '+8801711000001',
      line1: 'House 12, Road 7',
      area: 'Dhanmondi',
      city: 'Dhaka',
      postalCode: '1205',
      country: 'BD',
      isDefault: true,
    },
    {
      id: 'adr_office',
      userId: DEMO_USER_IDS.customer,
      label: 'Office',
      fullName: 'Rahim Uddin',
      phone: '+8801711000001',
      line1: 'Level 5, 32 Gulshan Avenue',
      area: 'Gulshan 1',
      city: 'Dhaka',
      postalCode: '1212',
      country: 'BD',
      isDefault: false,
    },
  ];
}
