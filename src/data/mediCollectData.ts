import {
  CollectorTeam,
  FacilityLocation,
  HistoryRecord,
  MediWasteType,
  NotificationRecord,
  UserSession,
} from '../types/medicollect';

export const DEFAULT_USER_SESSION: UserSession = {
  fullName: 'Ananya Rao',
  firstName: 'Ananya',
  roleTitle: 'Nurse',
  facility: "St. Mary's Hospital",
  email: 'ananya.rao@stmarys.org',
  initials: 'AR',
};

export const WASTE_TYPES_LIST: {
  type: MediWasteType;
  shortName: string;
  examples: string;
  guideSubtitle: string;
  tint: 'pink' | 'gold' | 'blue' | 'softblue';
  rules: string[];
}[] = [
  {
    type: 'Infectious waste',
    shortName: 'Infectious',
    examples: 'Dressings, swabs, cultures',
    guideSubtitle: 'Pink bag · dressings, swabs',
    tint: 'pink',
    rules: [
      'Use non-chlorinated pink/red infectious biohazard liner bags.',
      'Double-bag when reaching 75% capacity; never compact manually.',
      'Label bin ID and ward origin before sealing for collection.',
    ],
  },
  {
    type: 'Sharps',
    shortName: 'Sharps',
    examples: 'Needles, scalpels, lancets',
    guideSubtitle: 'Gold puncture-proof box',
    tint: 'gold',
    rules: [
      'Drop needles and blades directly into the gold puncture-proof container.',
      'Never recap, bend, or break used hypodermic needles.',
      'Seal permanently once contents reach the three-quarters fill line.',
    ],
  },
  {
    type: 'Pharmaceutical',
    shortName: 'Pharmaceutical',
    examples: 'Expired or unused medicines',
    guideSubtitle: 'Blue container · medicines',
    tint: 'blue',
    rules: [
      'Keep intact glass vials and expired medicine blister packs in blue containers.',
      'Separate cytotoxic chemotherapy residues into dedicated hazardous manifests.',
      'Record batch weight before pharmacy handoff.',
    ],
  },
  {
    type: 'General clinical',
    shortName: 'General clinical',
    examples: 'Non-infectious, packaging',
    guideSubtitle: 'White bag · packaging',
    tint: 'softblue',
    rules: [
      'Use white general clinical bags for sterile overwraps and uncontaminated cartons.',
      'Verify zero blood, body fluid, or sharps cross-contamination.',
      'Route through standard non-hazardous clinical waste pickup.',
    ],
  },
];

export const INITIAL_HISTORY: HistoryRecord[] = [
  {
    id: 'hist-1',
    kind: 'logs',
    title: 'BIN-0427 · 3.2 kg',
    subtitle: 'Infectious · Today',
    dateLabel: 'Today, 11:20 AM',
    detailText: 'Ward 4B · Sealed pink infectious bag logged for next truck collection.',
    weightKg: 3.2,
    iconType: 'trash',
    tint: 'pink',
  },
  {
    id: 'hist-2',
    kind: 'pickups',
    title: 'Pickup completed',
    subtitle: 'MW-198 · Yesterday',
    dateLabel: 'Yesterday, 4:15 PM',
    detailText: 'Truck MW-198 collected 42.0 kg from Block A loading bay.',
    iconType: 'truck',
    tint: 'blue',
  },
  {
    id: 'hist-3',
    kind: 'logs',
    title: 'Sharps box sealed',
    subtitle: 'BIN-0391 · 11 Dec',
    dateLabel: '11 Dec, 2:40 PM',
    detailText: 'Ward 4B · Gold puncture-proof sharps box sealed at three-quarters mark.',
    weightKg: 1.8,
    iconType: 'sharps',
    tint: 'gold',
  },
  {
    id: 'hist-4',
    kind: 'reports',
    title: 'Delay report IR-2019',
    subtitle: 'Resolved · 9 Dec',
    dateLabel: '9 Dec, 5:05 PM',
    detailText: 'Reported 1 hr delay on evening route; resolved by backup vehicle MW-204.',
    iconType: 'alert',
    tint: 'pink',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'notif-1',
    title: 'Truck on the way',
    subtitle: 'MW-204 arrives in 12 min',
    iconType: 'truck',
    tint: 'blue',
    targetScreen: 'gps_tracking',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Pickup confirmed',
    subtitle: 'Today, 2:30 PM',
    iconType: 'check',
    tint: 'gold',
    targetScreen: 'history',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Sharps box almost full',
    subtitle: 'Ward 4B · BIN-0391',
    iconType: 'alert',
    tint: 'pink',
    targetScreen: 'log_waste',
    read: false,
  },
  {
    id: 'notif-4',
    title: 'Training reminder',
    subtitle: 'Segregation refresher due',
    iconType: 'bell',
    tint: 'blue',
    targetScreen: 'segregation_guide',
    read: true,
  },
];

export const COLLECTOR_TEAMS: CollectorTeam[] = [
  {
    id: 'col-1',
    initials: 'GC',
    name: 'GreenCare Medical',
    subtitle: 'On duty · 24 hours',
    tint: 'pink',
    phoneExt: '+1 (800) 555-0192',
  },
  {
    id: 'col-2',
    initials: 'SD',
    name: 'SafeDisposal Co.',
    subtitle: 'On duty · 6 AM to 10 PM',
    tint: 'blue',
    phoneExt: '+1 (800) 555-0148',
  },
  {
    id: 'col-3',
    initials: 'SR',
    name: 'Sharps Response Unit',
    subtitle: 'Emergency pickups',
    tint: 'gold',
    phoneExt: '+1 (800) 555-0911',
  },
  {
    id: 'col-4',
    initials: 'FC',
    name: 'Facility coordinator',
    subtitle: 'Internal · ext. 214',
    tint: 'blue',
    phoneExt: 'Ext. 214',
  },
];

export const NEARBY_FACILITIES: FacilityLocation[] = [
  {
    id: 'fac-1',
    name: 'GreenCare Depot',
    subtitle: '2.1 km · Open 24 hours',
    address: '410 Biohazard Transfer Way, Medical District',
    acceptedStreams: 'Infectious, Sharps, Pharmaceutical',
    tint: 'blue',
  },
  {
    id: 'fac-2',
    name: 'SafeDisposal Plant',
    subtitle: '5.6 km · Open until 10 PM',
    address: '1280 East Industrial Parkway, Sector 4',
    acceptedStreams: 'Autoclave Treatment & High-Temp Incineration',
    tint: 'gold',
  },
];
