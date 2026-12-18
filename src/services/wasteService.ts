import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_PREVIEW_BINS,
  INITIAL_PREVIEW_MANIFESTS,
  INITIAL_PREVIEW_SCHEDULES,
} from '../data/segregationRules';
import {
  BinStatus,
  ManifestStatus,
  PickupSchedule,
  ScheduleStatus,
  VALIDATION_LIMITS,
  WasteBin,
  WasteCategory,
  WasteManifest,
} from '../types/waste';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeCode(value: string, maxLen: number, fallback: string): string {
  const cleaned = value
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned.length >= 3 ? cleaned : fallback;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function ensureUserProfile(uid: string, displayName: string, email: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');
  const safeName = clampString(displayName || 'Clinical Operator', VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const safeEmail = clampString(email || 'operator@biosort.local', 160);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName: safeName,
        facilityName: 'Metro General Medical Center',
        role: 'operator',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await setDoc(
      privateRef,
      {
        uid,
        email: safeEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export function subscribeWasteBins(
  uid: string,
  onData: (bins: WasteBin[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(collection(db, 'waste_bins'), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items: WasteBin[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          ownerId: String(data.ownerId ?? uid),
          wardName: String(data.wardName ?? ''),
          binCode: String(data.binCode ?? ''),
          category: (data.category as WasteCategory) ?? 'yellow',
          capacityKg: Number(data.capacityKg ?? 25),
          currentWeightKg: Number(data.currentWeightKg ?? 0),
          bagCount: Number(data.bagCount ?? 0),
          status: (data.status as BinStatus) ?? 'active',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'waste_bins');
      } catch (e) {
        onError(e as Error);
      }
    },
  );
}

export function subscribeWasteManifests(
  uid: string,
  onData: (manifests: WasteManifest[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(collection(db, 'waste_manifests'), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items: WasteManifest[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          ownerId: String(data.ownerId ?? uid),
          binId: String(data.binId ?? ''),
          manifestCode: String(data.manifestCode ?? ''),
          wardName: String(data.wardName ?? ''),
          category: (data.category as WasteCategory) ?? 'yellow',
          weightKg: Number(data.weightKg ?? 0),
          bagCount: Number(data.bagCount ?? 1),
          disposalMethod: String(data.disposalMethod ?? ''),
          handlerName: String(data.handlerName ?? ''),
          notes: String(data.notes ?? ''),
          status: (data.status as ManifestStatus) ?? 'segregated',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'waste_manifests');
      } catch (e) {
        onError(e as Error);
      }
    },
  );
}

export function subscribePickupSchedules(
  uid: string,
  onData: (schedules: PickupSchedule[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(collection(db, 'pickup_schedules'), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items: PickupSchedule[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          ownerId: String(data.ownerId ?? uid),
          routeCode: String(data.routeCode ?? ''),
          facilityZone: String(data.facilityZone ?? ''),
          vehicleNumber: String(data.vehicleNumber ?? ''),
          driverName: String(data.driverName ?? ''),
          categories: Array.isArray(data.categories) ? (data.categories as WasteCategory[]) : ['yellow'],
          totalWeightKg: Number(data.totalWeightKg ?? 0),
          manifestCount: Number(data.manifestCount ?? 0),
          scheduledSlot: String(data.scheduledSlot ?? ''),
          status: (data.status as ScheduleStatus) ?? 'scheduled',
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'pickup_schedules');
      } catch (e) {
        onError(e as Error);
      }
    },
  );
}

export async function createWasteBin(input: {
  wardName: string;
  binCode: string;
  category: WasteCategory;
  capacityKg: number;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const id = `bin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `waste_bins/${id}`;
  try {
    await setDoc(doc(db, 'waste_bins', id), {
      id,
      ownerId: uid,
      wardName: clampString(input.wardName, VALIDATION_LIMITS.WARD_NAME_MAX),
      binCode: sanitizeCode(input.binCode, VALIDATION_LIMITS.BIN_CODE_MAX, 'BIN-01'),
      category: input.category,
      capacityKg: Math.min(VALIDATION_LIMITS.MAX_WEIGHT_KG, Math.max(5, Number(input.capacityKg) || 25)),
      currentWeightKg: 0,
      bagCount: 0,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function logWasteManifestAndUpdateBin(input: {
  bin: WasteBin;
  weightKg: number;
  bagCount: number;
  disposalMethod: string;
  handlerName: string;
  notes: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');

  const manifestId = `man-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const manifestCode = `BMW-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const addedWeight = Math.min(VALIDATION_LIMITS.MAX_WEIGHT_KG, Math.max(0.1, Number(input.weightKg)));
  const addedBags = Math.min(VALIDATION_LIMITS.MAX_BAGS, Math.max(1, Math.round(Number(input.bagCount))));
  const newWeight = Math.min(VALIDATION_LIMITS.MAX_WEIGHT_KG, Number((input.bin.currentWeightKg + addedWeight).toFixed(2)));
  const newBagCount = Math.min(1000, input.bin.bagCount + addedBags);
  const fillRatio = newWeight / input.bin.capacityKg;
  const nextStatus: BinStatus =
    input.bin.status === 'pickup_requested'
      ? 'pickup_requested'
      : fillRatio >= 0.75
        ? 'near_full'
        : 'active';

  const batch = writeBatch(db);
  batch.set(doc(db, 'waste_manifests', manifestId), {
    id: manifestId,
    ownerId: uid,
    binId: input.bin.id,
    manifestCode: sanitizeCode(manifestCode, VALIDATION_LIMITS.MANIFEST_CODE_MAX, 'BMW-0001'),
    wardName: clampString(input.bin.wardName, VALIDATION_LIMITS.WARD_NAME_MAX),
    category: input.bin.category,
    weightKg: addedWeight,
    bagCount: addedBags,
    disposalMethod: clampString(input.disposalMethod, VALIDATION_LIMITS.DISPOSAL_METHOD_MAX),
    handlerName: clampString(input.handlerName, VALIDATION_LIMITS.HANDLER_NAME_MAX),
    notes: clampString(input.notes || '', VALIDATION_LIMITS.NOTES_MAX),
    status: 'segregated',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'waste_bins', input.bin.id), {
    currentWeightKg: newWeight,
    bagCount: newBagCount,
    status: nextStatus,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `waste_manifests/${manifestId}`);
  }
}

export async function updateBinState(
  binId: string,
  updates: Partial<Pick<WasteBin, 'currentWeightKg' | 'bagCount' | 'status'>>,
): Promise<void> {
  const path = `waste_bins/${binId}`;
  try {
    await updateDoc(doc(db, 'waste_bins', binId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function advanceManifestStatus(manifest: WasteManifest, nextStatus: ManifestStatus): Promise<void> {
  const path = `waste_manifests/${manifest.id}`;
  try {
    await updateDoc(doc(db, 'waste_manifests', manifest.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeManifest(manifestId: string): Promise<void> {
  const path = `waste_manifests/${manifestId}`;
  try {
    await deleteDoc(doc(db, 'waste_manifests', manifestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createPickupSchedule(input: {
  routeCode: string;
  facilityZone: string;
  vehicleNumber: string;
  driverName: string;
  categories: WasteCategory[];
  totalWeightKg: number;
  manifestCount: number;
  scheduledSlot: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const id = `sched-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `pickup_schedules/${id}`;
  try {
    await setDoc(doc(db, 'pickup_schedules', id), {
      id,
      ownerId: uid,
      routeCode: sanitizeCode(input.routeCode, VALIDATION_LIMITS.ROUTE_CODE_MAX, 'RTE-01'),
      facilityZone: clampString(input.facilityZone, VALIDATION_LIMITS.FACILITY_ZONE_MAX),
      vehicleNumber: clampString(input.vehicleNumber, VALIDATION_LIMITS.VEHICLE_NUMBER_MAX),
      driverName: clampString(input.driverName, VALIDATION_LIMITS.HANDLER_NAME_MAX),
      categories: input.categories.slice(0, 5),
      totalWeightKg: Math.max(0, Number(input.totalWeightKg) || 0),
      manifestCount: Math.max(0, Math.round(Number(input.manifestCount) || 0)),
      scheduledSlot: clampString(input.scheduledSlot, VALIDATION_LIMITS.SLOT_MAX),
      status: 'scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function advanceScheduleStatus(schedule: PickupSchedule, nextStatus: ScheduleStatus): Promise<void> {
  const path = `pickup_schedules/${schedule.id}`;
  try {
    await updateDoc(doc(db, 'pickup_schedules', schedule.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedSampleClinicalData(uid: string): Promise<void> {
  try {
    // 1. Seed bins first (max 6 docs)
    const binBatch = writeBatch(db);
    for (const bin of INITIAL_PREVIEW_BINS) {
      const binId = `${bin.id}-${uid.slice(0, 6)}`;
      binBatch.set(doc(db, 'waste_bins', binId), {
        id: binId,
        ownerId: uid,
        wardName: bin.wardName,
        binCode: bin.binCode,
        category: bin.category,
        capacityKg: bin.capacityKg,
        currentWeightKg: bin.currentWeightKg,
        bagCount: bin.bagCount,
        status: bin.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await binBatch.commit();

    // 2. Seed manifests (referencing seeded bins, max 5 docs, initial status segregated per rules)
    const manBatch = writeBatch(db);
    for (const man of INITIAL_PREVIEW_MANIFESTS) {
      const manId = `${man.id}-${uid.slice(0, 6)}`;
      const linkedBinId = `${man.binId}-${uid.slice(0, 6)}`;
      manBatch.set(doc(db, 'waste_manifests', manId), {
        id: manId,
        ownerId: uid,
        binId: linkedBinId,
        manifestCode: man.manifestCode,
        wardName: man.wardName,
        category: man.category,
        weightKg: man.weightKg,
        bagCount: man.bagCount,
        disposalMethod: man.disposalMethod,
        handlerName: man.handlerName,
        notes: man.notes,
        status: 'segregated',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 3. Seed pickup schedules (max 3 docs, initial status scheduled per rules)
    for (const sched of INITIAL_PREVIEW_SCHEDULES) {
      const schedId = `${sched.id}-${uid.slice(0, 6)}`;
      manBatch.set(doc(db, 'pickup_schedules', schedId), {
        id: schedId,
        ownerId: uid,
        routeCode: sched.routeCode,
        facilityZone: sched.facilityZone,
        vehicleNumber: sched.vehicleNumber,
        driverName: sched.driverName,
        categories: sched.categories,
        totalWeightKg: sched.totalWeightKg,
        manifestCount: sched.manifestCount,
        scheduledSlot: sched.scheduledSlot,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await manBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedSampleClinicalData');
  }
}
