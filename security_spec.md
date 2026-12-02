# Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Authentication Gate**: Unauthenticated clients cannot read or write any user profile, shop workspace, product, variant, customer, invoice, payment, expense, stock move, or shop settings document.
2. **Email Verification Gate**: Only users with `request.auth.token.email_verified == true` can read or write private shop data.
3. **Shop Isolation**: Every collection (`products`, `variants`, `customers`, `invoices`, `payments`, `expenses`, `stockMoves`, `settings`) lives under `/shops/{shopId}/...` where `shopId == request.auth.uid`. Cross-tenant reads and writes are strictly denied.
4. **Master Gate**: Subcollection writes verify that the parent `/shops/{shopId}` document exists and belongs to `request.auth.uid`.
5. **Strict Key & Size Guards**: Every document enforces required keys (`hasAll`), allowed keys (`hasOnly`), field types, string `.size()` bounds, regex-checked IDs (`^[a-zA-Z0-9_\-]+$`), and bounded array lengths.
6. **Privilege Escalation Prevention**: User profiles under `/users/{userId}` only permit `role == 'owner'` on create and forbid changing `role`, `uid`, or `createdAt` on update. Admin access is restricted to verified admin documents or the verified owner email (`maazq12345678@gmail.com` with `email_verified == true`).
7. **Terminal Invoice Locking**: Once an invoice reaches `status == 'cancelled'`, non-admin updates are blocked to prevent tampering with voided records.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Read**: `GET /shops/uidA/products/p-1` with `auth = null`.
2. **Unverified Email Write**: `CREATE /shops/uidA/products/p-1` with `auth = { uid: 'uidA', token: { email_verified: false } }`.
3. **Cross-Tenant Customer PII Read**: `GET /shops/uidA/customers/cust-1` as `uidB` (`email_verified: true`).
4. **Cross-Tenant Invoice Injection**: `CREATE /shops/uidA/invoices/inv-1` as `uidB`.
5. **Privilege Escalation on User Profile**: `CREATE /users/uidB` with `{ uid: 'uidB', email: 'b@example.com', role: 'admin', createdAt: '2026-12-02' }`.
6. **Ghost Field ("Shadow Update") on Product**: `CREATE /shops/uidA/products/p-1` with `{ id: 'p-1', name_en: 'Charger', isAdmin: true }`.
7. **ID Poisoning**: `CREATE /shops/uidA/products/invalid..id/../../etc` or 200-char ID.
8. **1MB String Exhaustion**: `CREATE /shops/uidA/customers/cust-1` with `name` of length 1000 characters (`> 150`).
9. **Orphan Subcollection Write**: `CREATE /shops/uidA/products/p-1` when `/shops/uidA` parent document does not exist.
10. **Immutable Field Tampering**: `UPDATE /shops/uidA` attempting to change `ownerId` from `uidA` to `uidB`.
11. **Terminal Invoice Re-activation**: `UPDATE /shops/uidA/invoices/inv-1` changing `status` from `'cancelled'` back to `'completed'`.
12. **Email Spoofing Attack**: `GET /products/legacy-1` with `{ email: 'maazq12345678@gmail.com', email_verified: false }`.
