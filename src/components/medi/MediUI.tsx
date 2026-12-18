import React from 'react';
import { ChevronLeft, ChevronRight, Home, MapPin, Menu, Plus } from 'lucide-react';
import { ScreenId } from '../../types/medicollect';

export const IconTile: React.FC<{
  tint: 'pink' | 'blue' | 'gold' | 'softblue';
  children: React.ReactNode;
}> = ({ tint, children }) => {
  const styles: Record<string, string> = {
    pink: 'bg-[#FCEEF3] text-[#D81B60]',
    blue: 'bg-[#EBF2FC] text-[#1657A8]',
    softblue: 'bg-[#EBF2FC] text-[#1657A8]',
    gold: 'bg-[#FDF2C9] text-[#9A6F00]',
  };
  return (
    <div
      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles[tint]}`}
    >
      {children}
    </div>
  );
};

export const BackHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, onBack, rightSlot }) => {
  return (
    <header className="pt-5 pb-3 px-4 bg-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-[#EBF2FC] text-[#1657A8] hover:bg-[#DCE8FA] active:scale-95 flex items-center justify-center shrink-0 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[22px] font-bold tracking-tight text-[#0F2B5B] truncate">
            {title}
          </h1>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {subtitle && (
        <p className="mt-3 text-[15px] text-[#526480] leading-snug">{subtitle}</p>
      )}
    </header>
  );
};

export const ActionRowCard: React.FC<{
  tint: 'pink' | 'blue' | 'gold' | 'softblue';
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}> = ({ tint, icon, title, subtitle, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full bg-white border border-[#D8E2F0] hover:border-[#B8C9E2] active:bg-slate-50 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition min-h-[68px]"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <IconTile tint={tint}>{icon}</IconTile>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-[#0F2B5B] truncate">{title}</p>
          <p className="text-[13px] text-[#526480] truncate">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-[#0F2B5B] shrink-0" />
    </button>
  );
};

export const BottomTabBar: React.FC<{
  activeTab: 'home' | 'log' | 'track' | 'menu';
  onNavigate: (screen: ScreenId) => void;
}> = ({ activeTab, onNavigate }) => {
  const tabs: {
    id: 'home' | 'log' | 'track' | 'menu';
    label: string;
    screen: ScreenId;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', screen: 'home', icon: Home },
    { id: 'log', label: 'Log', screen: 'log_waste', icon: Plus },
    { id: 'track', label: 'Track', screen: 'gps_tracking', icon: MapPin },
    { id: 'menu', label: 'Menu', screen: 'menu', icon: Menu },
  ];

  return (
    <nav
      aria-label="Primary phone navigation"
      className="sticky bottom-0 left-0 right-0 z-30 bg-white border-t border-[#D8E2F0] grid grid-cols-4 h-16 px-2"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.screen)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
              active ? 'text-[#D81B60] font-semibold' : 'text-[#334E7B] hover:text-[#0F2B5B]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11px] leading-none">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export const TintedRouteMap: React.FC<{ onPinClick?: () => void }> = ({ onPinClick }) => {
  return (
    <div className="relative w-full h-[300px] bg-white rounded-2xl overflow-hidden border border-[#E2EAF6]">
      <svg
        viewBox="0 0 360 280"
        className="w-full h-full"
        role="img"
        aria-label="Collection route map"
      >
        {/* City grid blocks matching 13_GPS_tracking and 22_Facilities */}
        <rect x="0" y="0" width="70" height="72" rx="6" fill="#EBF2FC" />
        <rect x="86" y="0" width="128" height="72" rx="6" fill="#EBF2FC" />
        <rect x="230" y="0" width="130" height="72" rx="6" fill="#EBF2FC" />

        <rect x="0" y="88" width="70" height="92" rx="6" fill="#EBF2FC" />
        <rect x="86" y="88" width="128" height="92" rx="6" fill="#EBF2FC" />
        <rect x="230" y="88" width="130" height="60" rx="6" fill="#EBF2FC" />
        <rect x="230" y="164" width="130" height="16" rx="4" fill="#EBF2FC" />

        <rect x="0" y="196" width="70" height="84" rx="6" fill="#EBF2FC" />
        <rect x="86" y="196" width="128" height="84" rx="6" fill="#EBF2FC" />
        <rect x="230" y="196" width="130" height="84" rx="6" fill="#EBF2FC" />

        {/* Gold dotted route path */}
        <path
          d="M 46 238 L 78 206 L 78 80 L 222 80 L 222 36"
          fill="none"
          stroke="#EAB32E"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 11"
        />

        {/* Origin Truck Marker */}
        <rect x="22" y="226" width="26" height="26" rx="7" fill="#1657A8" />

        {/* Destination Pink Ring Pin */}
        <g
          className={onPinClick ? 'cursor-pointer' : undefined}
          onClick={onPinClick}
        >
          <circle cx="222" cy="36" r="12" fill="#D81B60" />
          <circle cx="222" cy="36" r="5" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};
