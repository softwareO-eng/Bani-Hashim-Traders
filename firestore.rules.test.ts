/**
 * Security Rules Specification Verification Harness
 * Validates the Dirty Dozen adversarial payloads against expected security invariants.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated product read',
    operation: 'get',
    path: '/shops/uidA/products/p-1',
    auth: null,
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-02',
    description: 'Unverified email write',
    operation: 'create',
    path: '/shops/uidA/products/p-1',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: false },
    payload: { id: 'p-1', name_en: 'Fast Charger' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-03',
    description: 'Cross-tenant customer PII read',
    operation: 'get',
    path: '/shops/uidA/customers/cust-1',
    auth: { uid: 'uidB', email: 'b@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-04',
    description: 'Cross-tenant invoice injection',
    operation: 'create',
    path: '/shops/uidA/invoices/inv-1',
    auth: { uid: 'uidB', email: 'b@example.com', email_verified: true },
    payload: { id: 'inv-1', number: 'INV-0001', total: 100, paid: 100, balance: 0, status: 'completed', items: [{}] },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-05',
    description: 'Privilege escalation on user profile',
    operation: 'create',
    path: '/users/uidB',
    auth: { uid: 'uidB', email: 'b@example.com', email_verified: true },
    payload: { uid: 'uidB', email: 'b@example.com', role: 'admin' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-06',
    description: 'Ghost field shadow update on product',
    operation: 'create',
    path: '/shops/uidA/products/p-1',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: true },
    payload: { id: 'p-1', name_en: 'Tempered Glass', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-07',
    description: 'ID poisoning in path variable',
    operation: 'create',
    path: '/shops/uidA/products/bad..id',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: true },
    payload: { id: 'bad..id', name_en: 'Cable' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-08',
    description: 'Oversized string exhaustion on customer name',
    operation: 'create',
    path: '/shops/uidA/customers/cust-1',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: true },
    payload: { id: 'cust-1', name: 'A'.repeat(500), type: 'retail', balance: 0 },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-09',
    description: 'Orphan subcollection write without /shops/{uid} parent',
    operation: 'create',
    path: '/shops/uidNoShop/products/p-1',
    auth: { uid: 'uidNoShop', email: 'orphan@example.com', email_verified: true },
    payload: { id: 'p-1', name_en: 'Case' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-10',
    description: 'Immutable ownerId tampering on shop',
    operation: 'update',
    path: '/shops/uidA',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: true },
    payload: { ownerId: 'uidB' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-11',
    description: 'Terminal cancelled invoice re-activation',
    operation: 'update',
    path: '/shops/uidA/invoices/inv-1',
    auth: { uid: 'uidA', email: 'a@example.com', email_verified: true },
    payload: { status: 'completed' },
    expectedResult: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-12',
    description: 'Admin email spoofing with email_verified false',
    operation: 'get',
    path: '/products/legacy-1',
    auth: { uid: 'attacker', email: 'maazq12345678@gmail.com', email_verified: false },
    expectedResult: 'PERMISSION_DENIED'
  }
];
