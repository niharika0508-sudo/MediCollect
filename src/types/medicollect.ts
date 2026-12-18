export type ScreenId =
  | 'splash'
  | 'login'
  | 'signup'
  | 'forgot_password'
  | 'home'
  | 'menu'
  | 'log_waste'
  | 'waste_details'
  | 'scan_bin'
  | 'logged'
  | 'segregation_guide'
  | 'request_pickup'
  | 'gps_tracking'
  | 'call_collectors'
  | 'calling'
  | 'report_incident'
  | 'delayed_collection'
  | 'sharps_injury'
  | 'report_sent'
  | 'history'
  | 'notifications'
  | 'facilities'
  | 'profile'
  | 'settings'
  | 'help';

export type MediWasteType = 'Infectious waste' | 'Sharps' | 'Pharmaceutical' | 'General clinical';

export type ContainerShape = 'Bag' | 'Box' | 'Bin';

export type HistoryKind = 'logs' | 'pickups' | 'reports';

export interface HistoryRecord {
  id: string;
  kind: HistoryKind;
  title: string;
  subtitle: string;
  dateLabel: string;
  detailText: string;
  weightKg?: number;
  iconType: 'trash' | 'truck' | 'sharps' | 'alert';
  tint: 'pink' | 'blue' | 'gold';
}

export interface NotificationRecord {
  id: string;
  title: string;
  subtitle: string;
  iconType: 'truck' | 'check' | 'alert' | 'bell';
  tint: 'blue' | 'gold' | 'pink';
  targetScreen: ScreenId;
  read: boolean;
}

export interface CollectorTeam {
  id: string;
  initials: string;
  name: string;
  subtitle: string;
  tint: 'pink' | 'blue' | 'gold';
  phoneExt: string;
}

export interface FacilityLocation {
  id: string;
  name: string;
  subtitle: string;
  address: string;
  acceptedStreams: string;
  tint: 'blue' | 'gold';
}

export interface UserSession {
  fullName: string;
  firstName: string;
  roleTitle: string;
  facility: string;
  email: string;
  initials: string;
}
