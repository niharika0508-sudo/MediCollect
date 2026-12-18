/**
 * Firestore Security Rules Verification Specification (Dirty Dozen Adversarial Suite)
 * Documents and verifies expected PERMISSION_DENIED vs ALLOW outcomes against firestore.rules.
 */

export interface SecurityRuleTestCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'ALLOW' | 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: SecurityRuleTestCase[] = [
  {
    id: 'DD-01',
    collection: 'waste_bins',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated read request without Firebase Auth context.',
  },
  {
    id: 'DD-02',
    collection: 'waste_manifests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Email spoofing attempt where email matches admin but email_verified is false.',
  },
  {
    id: 'DD-03',
    collection: 'waste_bins',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Unscoped collection list query without ownerId == request.auth.uid constraint.',
  },
  {
    id: 'DD-04',
    collection: 'waste_bins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Identity spoofing where payload ownerId differs from request.auth.uid.',
  },
  {
    id: 'DD-05',
    collection: 'waste_manifests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Shadow ghost field injection (isApproved: true) blocked by keys().hasOnly().',
  },
  {
    id: 'DD-06',
    collection: 'waste_bins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Path variable poisoning with invalid characters or >128 char document ID.',
  },
  {
    id: 'DD-07',
    collection: 'waste_bins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Mismatched payload id field vs document path variable binId.',
  },
  {
    id: 'DD-08',
    collection: 'waste_manifests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Orphaned manifest referencing a nonexistent or unowned binId.',
  },
  {
    id: 'DD-09',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Privilege escalation attempt setting role to supervisor on self-registration.',
  },
  {
    id: 'DD-10',
    collection: 'waste_manifests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Client timestamp forgery where createdAt != request.time.',
  },
  {
    id: 'DD-11',
    collection: 'waste_manifests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Terminal state bypass mutating a treated manifest back to segregated.',
  },
  {
    id: 'DD-12',
    collection: 'pickup_schedules',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Array overflow or unallowlisted waste category in categories array.',
  },
];
