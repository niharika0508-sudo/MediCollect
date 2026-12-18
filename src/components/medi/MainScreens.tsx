import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  Check,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Settings,
  Shield,
  Sliders,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { NEARBY_FACILITIES } from '../../data/mediCollectData';
import {
  HistoryKind,
  HistoryRecord,
  NotificationRecord,
  ScreenId,
  UserSession,
} from '../../types/medicollect';
import { PWAInstallButton } from '../PWAInstallButton';
import { ActionRowCard, BackHeader, BottomTabBar, TintedRouteMap } from './MediUI';

interface MainScreensProps {
  screen:
    | 'home'
    | 'menu'
    | 'history'
    | 'notifications'
    | 'facilities'
    | 'profile'
    | 'settings'
    | 'help';
  user: UserSession;
  loggedCount: number;
  totalWeightKg: number;
  openReportsCount: number;
  nextPickupSlot: string;
  history: HistoryRecord[];
  notifications: NotificationRecord[];
  gpsEnabled: boolean;
  unitMode: 'kg' | 'lbs';
  onToggleGps: () => void;
  onToggleUnit: () => void;
  onMarkNotificationRead: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onBack: () => void;
  onStartCall: (name: string, initials: string) => void;
  onSignOut: () => void;
}

export const MainScreens: React.FC<MainScreensProps> = ({
  screen,
  user,
  loggedCount,
  totalWeightKg,
  openReportsCount,
  nextPickupSlot,
  history,
  notifications,
  gpsEnabled,
  unitMode,
  onToggleGps,
  onToggleUnit,
  onMarkNotificationRead,
  onNavigate,
  onBack,
  onStartCall,
  onSignOut,
}) => {
  const [historyFilter, setHistoryFilter] = useState<'all' | HistoryKind>('all');
  const [selectedHistory, setSelectedHistory] = useState<HistoryRecord | null>(null);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [profileDetailBanner, setProfileDetailBanner] = useState<string | null>(null);

  if (screen === 'home') {
    const displayWeight =
      unitMode === 'kg' ? totalWeightKg.toFixed(1) : (totalWeightKg * 2.20462).toFixed(1);

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div className="px-4 pt-8 pb-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-[26px] font-bold tracking-tight text-[#0F2B5B]">
              Hello, {user.firstName}
            </h1>
            <PWAInstallButton />
          </div>

          {/* Next Collection Blue Card */}
          <button
            type="button"
            onClick={() => onNavigate('gps_tracking')}
            className="w-full text-left bg-[#1657A8] hover:bg-[#134D96] rounded-3xl p-5 text-white transition"
          >
            <p className="text-xs font-bold tracking-wider uppercase text-[#FACC15]">
              NEXT COLLECTION
            </p>
            <p className="mt-1.5 text-[24px] font-bold leading-tight">{nextPickupSlot}</p>
            <p className="mt-1 text-sm text-white/90">Truck MW-204 · 12 min away</p>
            <div className="mt-4 h-2.5 w-full rounded-full bg-[#2E6EC0] overflow-hidden">
              <div className="h-full w-[65%] rounded-full bg-[#EAB32E]" />
            </div>
          </button>

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="bg-[#EDF3FB] hover:bg-[#E1ECFA] rounded-2xl p-3 text-left transition"
            >
              <p className="text-[12px] font-semibold text-[#1657A8] leading-tight">
                Logged today
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#0F2B5B] tabular-nums">
                {loggedCount}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="bg-[#EDF3FB] hover:bg-[#E1ECFA] rounded-2xl p-3 text-left transition"
            >
              <p className="text-[12px] font-semibold text-[#1657A8] leading-tight">
                Weight ({unitMode})
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#0F2B5B] tabular-nums">
                {displayWeight}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="bg-[#EDF3FB] hover:bg-[#E1ECFA] rounded-2xl p-3 text-left transition"
            >
              <p className="text-[12px] font-semibold text-[#1657A8] leading-tight">
                Open reports
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#0F2B5B] tabular-nums">
                {openReportsCount}
              </p>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="pt-1 space-y-2.5">
            <h2 className="text-[17px] font-bold text-[#0F2B5B]">Quick actions</h2>

            <ActionRowCard
              tint="pink"
              icon={<Plus className="w-5 h-5" />}
              title="Log medical waste"
              subtitle="Record a new bin or bag"
              onClick={() => onNavigate('log_waste')}
            />
            <ActionRowCard
              tint="gold"
              icon={<AlertTriangle className="w-5 h-5" />}
              title="Report an incident"
              subtitle="Delay or sharps injury"
              onClick={() => onNavigate('report_incident')}
            />
            <ActionRowCard
              tint="blue"
              icon={<Phone className="w-5 h-5" />}
              title="Call a collector"
              subtitle="Reach your assigned team"
              onClick={() => onNavigate('call_collectors')}
            />
            <ActionRowCard
              tint="pink"
              icon={<MapPin className="w-5 h-5" />}
              title="Track collection"
              subtitle="Live truck location"
              onClick={() => onNavigate('gps_tracking')}
            />
          </div>
        </div>

        <BottomTabBar activeTab="home" onNavigate={onNavigate} />
      </div>
    );
  }

  if (screen === 'menu') {
    const unreadCount = notifications.filter((n) => !n.read).length;
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div className="pb-6">
          <BackHeader title="Menu" onBack={onBack} />
          <div className="px-4 space-y-2.5">
            <ActionRowCard
              tint="pink"
              icon={<Plus className="w-5 h-5" />}
              title="Log medical waste"
              subtitle="Categorise and record"
              onClick={() => onNavigate('log_waste')}
            />
            <ActionRowCard
              tint="blue"
              icon={<Truck className="w-5 h-5" />}
              title="Request pickup"
              subtitle="Schedule a collection"
              onClick={() => onNavigate('request_pickup')}
            />
            <ActionRowCard
              tint="pink"
              icon={<MapPin className="w-5 h-5" />}
              title="GPS tracking"
              subtitle="Follow trucks live"
              onClick={() => onNavigate('gps_tracking')}
            />
            <ActionRowCard
              tint="blue"
              icon={<Phone className="w-5 h-5" />}
              title="Call collectors"
              subtitle="Contact directory"
              onClick={() => onNavigate('call_collectors')}
            />
            <ActionRowCard
              tint="gold"
              icon={<AlertTriangle className="w-5 h-5" />}
              title="Report incident"
              subtitle="Delays and sharps injuries"
              onClick={() => onNavigate('report_incident')}
            />
            <ActionRowCard
              tint="blue"
              icon={<FileText className="w-5 h-5" />}
              title="Segregation guide"
              subtitle="Colour codes and rules"
              onClick={() => onNavigate('segregation_guide')}
            />
            <ActionRowCard
              tint="gold"
              icon={<Clock className="w-5 h-5" />}
              title="History"
              subtitle="Past logs and pickups"
              onClick={() => onNavigate('history')}
            />
            <ActionRowCard
              tint="pink"
              icon={<HelpCircle className="w-5 h-5" />}
              title="Help and protocols"
              subtitle="Emergency steps"
              onClick={() => onNavigate('help')}
            />

            <div className="pt-2 border-t border-[#E2EAF6] space-y-2.5">
              <ActionRowCard
                tint="blue"
                icon={<Bell className="w-5 h-5" />}
                title="Notifications"
                subtitle={unreadCount > 0 ? `${unreadCount} new alerts` : 'All caught up'}
                onClick={() => onNavigate('notifications')}
              />
              <ActionRowCard
                tint="gold"
                icon={<Building2 className="w-5 h-5" />}
                title="Nearby facilities"
                subtitle="Depots and disposal plants"
                onClick={() => onNavigate('facilities')}
              />
              <ActionRowCard
                tint="pink"
                icon={<UserIcon className="w-5 h-5" />}
                title="Profile"
                subtitle={`${user.fullName} · ${user.facility}`}
                onClick={() => onNavigate('profile')}
              />
              <ActionRowCard
                tint="blue"
                icon={<Settings className="w-5 h-5" />}
                title="Settings"
                subtitle="Location, units, security"
                onClick={() => onNavigate('settings')}
              />
            </div>
          </div>
        </div>

        <BottomTabBar activeTab="menu" onNavigate={onNavigate} />
      </div>
    );
  }

  if (screen === 'history') {
    const filtered = history.filter((item) =>
      historyFilter === 'all' ? true : item.kind === historyFilter,
    );

    const renderIcon = (item: HistoryRecord) => {
      if (item.iconType === 'truck') return <Truck className="w-5 h-5" />;
      if (item.iconType === 'sharps') return <Pencil className="w-5 h-5" />;
      if (item.iconType === 'alert') return <AlertTriangle className="w-5 h-5" />;
      return <Trash2 className="w-5 h-5" />;
    };

    return (
      <div className="min-h-screen bg-white">
        <BackHeader title="History" onBack={onBack} />
        <div className="px-4 pb-8 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'logs', label: 'Logs' },
                { id: 'pickups', label: 'Pickups' },
                { id: 'reports', label: 'Reports' },
              ] as const
            ).map((chip) => {
              const active = historyFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setHistoryFilter(chip.id)}
                  className={`px-4 h-9 rounded-full text-sm font-semibold border transition whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#D81B60] text-white border-[#D81B60]'
                      : 'bg-white text-[#0F2B5B] border-[#CBD5E1] hover:bg-slate-50'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {filtered.map((item) => (
              <ActionRowCard
                key={item.id}
                tint={item.tint}
                icon={renderIcon(item)}
                title={item.title}
                subtitle={item.subtitle}
                onClick={() => setSelectedHistory(item)}
              />
            ))}
          </div>

          {selectedHistory && (
            <div className="mt-4 p-4 rounded-2xl bg-[#EDF3FB] border border-[#D8E2F0] space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#0F2B5B]">{selectedHistory.title}</p>
                <button
                  type="button"
                  onClick={() => setSelectedHistory(null)}
                  className="text-xs font-semibold text-[#1657A8]"
                >
                  Close
                </button>
              </div>
              <p className="text-xs text-[#526480]">{selectedHistory.dateLabel}</p>
              <p className="text-sm text-[#0F2B5B]">{selectedHistory.detailText}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'notifications') {
    const renderIcon = (n: NotificationRecord) => {
      if (n.iconType === 'truck') return <Truck className="w-5 h-5" />;
      if (n.iconType === 'check') return <Check className="w-5 h-5" />;
      if (n.iconType === 'alert') return <AlertTriangle className="w-5 h-5" />;
      return <Bell className="w-5 h-5" />;
    };

    return (
      <div className="min-h-screen bg-white">
        <BackHeader title="Notifications" onBack={onBack} />
        <div className="px-4 pb-8 space-y-2.5">
          {notifications.map((n) => (
            <ActionRowCard
              key={n.id}
              tint={n.tint}
              icon={renderIcon(n)}
              title={n.title}
              subtitle={n.subtitle}
              onClick={() => {
                onMarkNotificationRead(n.id);
                onNavigate(n.targetScreen);
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (screen === 'facilities') {
    const selectedFacility = NEARBY_FACILITIES.find((f) => f.id === selectedFacilityId);
    return (
      <div className="min-h-screen bg-white">
        <BackHeader title="Nearby facilities" onBack={onBack} />
        <div className="px-4 pb-8 space-y-3">
          <TintedRouteMap />

          <div className="space-y-2.5">
            {NEARBY_FACILITIES.map((fac) => (
              <ActionRowCard
                key={fac.id}
                tint={fac.tint}
                icon={<MapPin className="w-5 h-5" />}
                title={fac.name}
                subtitle={fac.subtitle}
                onClick={() =>
                  setSelectedFacilityId(selectedFacilityId === fac.id ? null : fac.id)
                }
              />
            ))}
          </div>

          {selectedFacility && (
            <div className="p-4 rounded-2xl bg-[#EDF3FB] border border-[#D8E2F0] space-y-1.5">
              <p className="text-sm font-bold text-[#0F2B5B]">{selectedFacility.name}</p>
              <p className="text-xs text-[#526480]">{selectedFacility.address}</p>
              <p className="text-xs text-[#0F2B5B]">
                Accepts: {selectedFacility.acceptedStreams}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'profile') {
    return (
      <div className="min-h-screen bg-white">
        <BackHeader title="Profile" onBack={onBack} />
        <div className="px-4 pb-8">
          <div className="flex flex-col items-center text-center py-5">
            <div className="w-24 h-24 rounded-full bg-[#FCEEF3] text-[#D81B60] flex items-center justify-center text-3xl font-bold">
              {user.initials}
            </div>
            <h2 className="mt-4 text-xl font-bold text-[#0F2B5B]">{user.fullName}</h2>
            <p className="mt-1 text-sm text-[#526480]">
              {user.roleTitle} · {user.facility}
            </p>
          </div>

          <div className="space-y-2.5">
            <ActionRowCard
              tint="blue"
              icon={<UserIcon className="w-5 h-5" />}
              title="Personal details"
              subtitle="Name, email, staff ID"
              onClick={() =>
                setProfileDetailBanner(`${user.fullName} · ${user.email} · ${user.facility}`)
              }
            />
            <ActionRowCard
              tint="gold"
              icon={<Shield className="w-5 h-5" />}
              title="Training and permits"
              subtitle="Valid until Mar 2027"
              onClick={() =>
                setProfileDetailBanner(
                  'Biomedical Waste Handling & Sharps Safety Permit active through Mar 2027.',
                )
              }
            />
            <ActionRowCard
              tint="pink"
              icon={<LogOut className="w-5 h-5" />}
              title="Sign out"
              subtitle="Switch facility account"
              onClick={onSignOut}
            />
          </div>

          {profileDetailBanner && (
            <div className="mt-4 p-4 rounded-2xl bg-[#EDF3FB] text-sm text-[#0F2B5B]">
              {profileDetailBanner}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'settings') {
    return (
      <div className="min-h-screen bg-white">
        <BackHeader title="Settings" onBack={onBack} />
        <div className="px-4 pb-8 space-y-2.5">
          <ActionRowCard
            tint="pink"
            icon={<MapPin className="w-5 h-5" />}
            title="Location access"
            subtitle={gpsEnabled ? 'GPS tracking is on' : 'GPS tracking is paused'}
            onClick={onToggleGps}
          />
          <ActionRowCard
            tint="blue"
            icon={<Bell className="w-5 h-5" />}
            title="Notifications"
            subtitle="Pickups and reports"
            onClick={() => onNavigate('notifications')}
          />
          <ActionRowCard
            tint="gold"
            icon={<Lock className="w-5 h-5" />}
            title="Privacy and security"
            subtitle="Password, biometrics"
            onClick={() => onNavigate('forgot_password')}
          />
          <ActionRowCard
            tint="blue"
            icon={<Sliders className="w-5 h-5" />}
            title="Preferences"
            subtitle={`Language, units (${unitMode})`}
            onClick={onToggleUnit}
          />
          <ActionRowCard
            tint="pink"
            icon={<HelpCircle className="w-5 h-5" />}
            title="Help centre"
            subtitle="Guides and support"
            onClick={() => onNavigate('help')}
          />
        </div>
      </div>
    );
  }

  // 25_Help
  return (
    <div className="min-h-screen bg-white">
      <BackHeader title="Help and protocols" onBack={onBack} />
      <div className="px-4 pb-8 space-y-3">
        <div className="bg-[#D81B60] text-white rounded-2xl p-4 space-y-1">
          <h2 className="text-base font-bold">Sharps injury steps</h2>
          <p className="text-sm leading-snug text-white/95">
            1. Wash with soap and water. 2. Do not squeeze. 3. Report within 2 hours.
          </p>
        </div>

        <div className="space-y-2.5">
          <ActionRowCard
            tint="blue"
            icon={<FileText className="w-5 h-5" />}
            title="Spill response"
            subtitle="Contain, disinfect, report"
            onClick={() => onNavigate('segregation_guide')}
          />
          <ActionRowCard
            tint="gold"
            icon={<Phone className="w-5 h-5" />}
            title="Call the safety officer"
            subtitle="Ext. 112"
            onClick={() => onStartCall('Safety Officer', 'SO')}
          />
          <ActionRowCard
            tint="pink"
            icon={<HelpCircle className="w-5 h-5" />}
            title="Contact support"
            subtitle="help@medicollect.app"
            onClick={() => onStartCall('MediCollect Support', 'MC')}
          />
        </div>
      </div>
    </div>
  );
};
