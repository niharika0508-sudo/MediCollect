export type WasteCategory = 'yellow' | 'red' | 'white' | 'blue' | 'black';

export type BinStatus = 'active' | 'near_full' | 'pickup_requested';
export type ManifestStatus = 'segregated' | 'pickup_scheduled' | 'dispatched' | 'treated';
export type ScheduleStatus = 'scheduled' | 'in_transit' | 'completed';
export type UserRole = 'operator' | 'supervisor';

export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  CODE_PATTERN: /^[A-Z0-9-]+$/,
  DISPLAY_NAME_MAX: 80,
  FACILITY_NAME_MAX: 120,
  WARD_NAME_MIN: 2,
  WARD_NAME_MAX: 80,
  BIN_CODE_MIN: 3,
  BIN_CODE_MAX: 24,
  MANIFEST_CODE_MIN: 4,
  MANIFEST_CODE_MAX: 32,
  ROUTE_CODE_MIN: 3,
  ROUTE_CODE_MAX: 24,
  DISPOSAL_METHOD_MIN: 3,
  DISPOSAL_METHOD_MAX: 80,
  HANDLER_NAME_MIN: 2,
  HANDLER_NAME_MAX: 80,
  NOTES_MAX: 280,
  FACILITY_ZONE_MAX: 80,
  VEHICLE_NUMBER_MAX: 32,
  SLOT_MAX: 40,
  MAX_WEIGHT_KG: 500,
  MAX_BAGS: 500,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  facilityName: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WasteBin {
  id: string;
  ownerId: string;
  wardName: string;
  binCode: string;
  category: WasteCategory;
  capacityKg: number;
  currentWeightKg: number;
  bagCount: number;
  status: BinStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface WasteManifest {
  id: string;
  ownerId: string;
  binId: string;
  manifestCode: string;
  wardName: string;
  category: WasteCategory;
  weightKg: number;
  bagCount: number;
  disposalMethod: string;
  handlerName: string;
  notes: string;
  status: ManifestStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PickupSchedule {
  id: string;
  ownerId: string;
  routeCode: string;
  facilityZone: string;
  vehicleNumber: string;
  driverName: string;
  categories: WasteCategory[];
  totalWeightKg: number;
  manifestCount: number;
  scheduledSlot: string;
  status: ScheduleStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SegregationCategorySpec {
  id: WasteCategory;
  code: string;
  label: string;
  shortLabel: string;
  swatchHex: string;
  bgTintClass: string;
  textColorClass: string;
  containerType: string;
  treatmentProtocol: string;
  disposalMethod: string;
  acceptedExamples: string[];
  prohibitedExamples: string[];
}

export interface WasteItemGuide {
  id: string;
  itemName: string;
  keywords: string[];
  category: WasteCategory;
  departmentOrigin: string;
  containerSpec: string;
  handlingInstruction: string;
}
