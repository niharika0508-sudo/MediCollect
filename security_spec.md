# BioSort Security Specification & Payload Audit

## 1. Data Invariants
1. **Identity Ownership**: Every `waste_bins`, `waste_manifests`, and `pickup_schedules` document must bind `ownerId` to `request.auth.uid` on creation and preserve `ownerId` and `createdAt` immutably on update.
2. **Relational Integrity**: Every `waste_manifests` document must reference an existing or atomically created `waste_bins/{binId}` document owned by the same operator (`ownerId == request.auth.uid`).
3. **Verified Email Gate**: All reads and writes require an authenticated Firebase user with `request.auth.token.email_verified == true`.
4. **Terminal State Locking**: Once a `waste_manifests` record reaches `status == 'treated'` or a `pickup_schedules` record reaches `status == 'completed'`, non-admin operators cannot mutate it.
5. **PII Isolation**: User email addresses are isolated in `users/{userId}/private/{docId}` and readable/writable only by the owner or verified admin.
6. **Privilege Escalation Prevention**: New user profiles are forced to `role == 'operator'` on self-registration; only verified admins can elevate roles.

## 2. Dirty Dozen Adversarial Payloads
1. **Unauthenticated Read**: Read `/waste_bins` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Write `/waste_manifests` with `email: 'kshitijsingh4020@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-Tenant List**: List `/waste_bins` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
4. **Identity Spoofing**: Create `/waste_bins/bin1` with `ownerId: 'other-uid'` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field**: Create `/waste_manifests/m1` with extra key `isApproved: true` -> `PERMISSION_DENIED`.
6. **Path ID Poisoning**: Create `/waste_bins/bad$id..` -> `PERMISSION_DENIED`.
7. **Mismatched Document ID**: Create `/waste_bins/bin1` with `data.id: 'bin2'` -> `PERMISSION_DENIED`.
8. **Orphaned Manifest**: Create `/waste_manifests/m1` with nonexistent `binId: 'missing-bin'` -> `PERMISSION_DENIED`.
9. **Role Self-Escalation**: Create `/users/{uid}` with `role: 'supervisor'` as non-admin -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Create `/waste_manifests/m1` with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Update `/waste_manifests/m1` from `treated` back to `segregated` as non-admin -> `PERMISSION_DENIED`.
12. **Array Overflow / Invalid Category**: Create `/pickup_schedules/p1` with `categories: ['nuclear']` or 6 elements -> `PERMISSION_DENIED`.
