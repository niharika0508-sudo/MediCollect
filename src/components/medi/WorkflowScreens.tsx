import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Droplet,
  Mic,
  MicOff,
  Pencil,
  Phone,
  PhoneOff,
  QrCode,
  ScanLine,
  Trash2,
  Truck,
} from 'lucide-react';
import { COLLECTOR_TEAMS, WASTE_TYPES_LIST } from '../../data/mediCollectData';
import { ContainerShape, MediWasteType, ScreenId } from '../../types/medicollect';
import { ActionRowCard, BackHeader, BottomTabBar, IconTile, TintedRouteMap } from './MediUI';

interface WorkflowScreensProps {
  screen:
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
    | 'report_sent';
  selectedWasteType: MediWasteType;
  scannedBinId: string;
  lastLoggedSummary: { binId: string; weightKg: number; wasteType: MediWasteType };
  lastReportRef: string;
  activeCallTarget: { name: string; initials: string };
  onSelectWasteType: (type: MediWasteType) => void;
  onScannedBin: (binId: string) => void;
  onConfirmWasteLog: (payload: {
    binId: string;
    weightKg: number;
    ward: string;
    container: ContainerShape;
    notes: string;
  }) => Promise<void>;
  onRequestPickup: (payload: {
    location: string;
    dateLabel: string;
    timeSlot: string;
    estimatedWeightKg: number;
  }) => Promise<void>;
  onSubmitDelayReport: (payload: {
    scheduledPickup: string;
    location: string;
    lateness: string;
    details: string;
  }) => Promise<void>;
  onSubmitSharpsReport: (payload: {
    dateTime: string;
    location: string;
    injuryType: string;
    description: string;
  }) => Promise<void>;
  onStartCall: (name: string, initials: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onBack: () => void;
}

export const WorkflowScreens: React.FC<WorkflowScreensProps> = ({
  screen,
  selectedWasteType,
  scannedBinId,
  lastLoggedSummary,
  lastReportRef,
  activeCallTarget,
  onSelectWasteType,
  onScannedBin,
  onConfirmWasteLog,
  onRequestPickup,
  onSubmitDelayReport,
  onSubmitSharpsReport,
  onStartCall,
  onNavigate,
  onBack,
}) => {
  // 8_Waste_details state
  const [binId, setBinId] = useState(scannedBinId || 'BIN-0427');
  const [weightKg, setWeightKg] = useState('3.2');
  const [ward, setWard] = useState('Ward 4B');
  const [container, setContainer] = useState<ContainerShape>('Bag');
  const [notes, setNotes] = useState('');

  // 11_Segregation_guide expandable item
  const [expandedGuide, setExpandedGuide] = useState<MediWasteType | null>(null);

  // 12_Request_pickup state
  const [pickupLocation, setPickupLocation] = useState('Ward 4B, Block A');
  const [pickupDate, setPickupDate] = useState<'Today' | 'Tomorrow' | 'Pick date'>('Today');
  const [customDate, setCustomDate] = useState('');
  const [pickupSlot, setPickupSlot] = useState<'10:00' | '14:30' | '17:00'>('14:30');
  const [estimatedWeight, setEstimatedWeight] = useState('40');

  // 15_Calling live timer & mute state
  const [callSeconds, setCallSeconds] = useState(7);
  const [muted, setMuted] = useState(false);

  // 17_Delayed_collection state
  const [delayPickupTime, setDelayPickupTime] = useState('Today, 2:30 PM');
  const [delayLocation, setDelayLocation] = useState('Ward 4B, Block A');
  const [delayDuration, setDelayDuration] = useState<'1 hr' | '3 hrs' | 'Missed'>('3 hrs');
  const [delayDetails, setDelayDetails] = useState('');

  // 18_Sharps_injury state
  const [injuryDateTime, setInjuryDateTime] = useState('13 Dec, 10:15');
  const [injuryLocation, setInjuryLocation] = useState('Ward 4B');
  const [injuryType, setInjuryType] = useState<'Needle-stick' | 'Cut' | 'Other'>('Needle-stick');
  const [injuryDescription, setInjuryDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (scannedBinId) {
      setBinId(scannedBinId);
    }
  }, [scannedBinId]);

  useEffect(() => {
    if (screen !== 'calling') {
      setCallSeconds(7);
      setMuted(false);
      return;
    }
    const timer = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  // 7_Log_waste
  if (screen === 'log_waste') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div className="pb-6">
          <BackHeader
            title="Log waste"
            subtitle="Step 1 of 3 · Choose the waste type"
            onBack={onBack}
          />
          <div className="px-4 space-y-2.5">
            {WASTE_TYPES_LIST.map((item) => (
              <ActionRowCard
                key={item.type}
                tint={item.tint}
                icon={<Trash2 className="w-5 h-5" />}
                title={item.type}
                subtitle={item.examples}
                onClick={() => {
                  onSelectWasteType(item.type);
                  onNavigate('waste_details');
                }}
              />
            ))}

            <button
              type="button"
              onClick={() => onNavigate('scan_bin')}
              className="mt-2 w-full h-14 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-bold text-[15px] flex items-center justify-center gap-2.5 transition"
            >
              <QrCode className="w-5 h-5" />
              Scan bin QR code
            </button>
          </div>
        </div>

        <BottomTabBar activeTab="log" onNavigate={onNavigate} />
      </div>
    );
  }

  // 8_Waste_details
  if (screen === 'waste_details') {
    const handleConfirm = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitting(true);
      try {
        await onConfirmWasteLog({
          binId: binId.trim() || 'BIN-0427',
          weightKg: Math.max(0.1, Number(weightKg) || 3.2),
          ward: ward.trim() || 'Ward 4B',
          container,
          notes: notes.trim(),
        });
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader
            title="Waste details"
            subtitle={`Step 2 of 3 · ${selectedWasteType}`}
            onBack={onBack}
          />

          <form id="waste-details-form" onSubmit={handleConfirm} className="px-4 pt-1 space-y-3.5">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                Bin or bag ID
              </label>
              <input
                type="text"
                required
                value={binId}
                onChange={(e) => setBinId(e.target.value.toUpperCase())}
                placeholder="BIN-0427"
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="500"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="3.2"
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] tabular-nums focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                Ward or department
              </label>
              <input
                type="text"
                required
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="Ward 4B"
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <p className="block text-sm font-semibold text-[#0F2B5B] mb-2">Container</p>
              <div className="flex items-center gap-2.5">
                {(['Bag', 'Box', 'Bin'] as ContainerShape[]).map((item) => {
                  const active = container === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setContainer(item)}
                      className={`px-5 h-10 rounded-full text-sm font-semibold border transition ${
                        active
                          ? 'bg-[#D81B60] text-white border-[#D81B60]'
                          : 'bg-white text-[#0F2B5B] border-[#CBD5E1] hover:bg-slate-50'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional"
                className="w-full p-3.5 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>
          </form>
        </div>

        <div className="p-4">
          <button
            type="submit"
            form="waste-details-form"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] active:scale-[0.99] text-white font-bold text-base transition disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Confirm log'}
          </button>
        </div>
      </div>
    );
  }

  // 9_Scan_bin
  if (screen === 'scan_bin') {
    const sampleBins = ['BIN-0427', 'BIN-0391', 'BIN-0518'];
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Scan bin" onBack={onBack} />
          <div className="px-4">
            <button
              type="button"
              onClick={() => {
                const picked = sampleBins[Math.floor(Math.random() * sampleBins.length)];
                onScannedBin(picked);
                onNavigate('waste_details');
              }}
              className="w-full h-[540px] rounded-3xl bg-[#0F2B5B] flex flex-col items-center justify-center p-6 relative group"
            >
              <div className="w-56 h-56 rounded-3xl border-2 border-[#EAB32E] flex items-center justify-center group-hover:scale-105 transition">
                <ScanLine className="w-12 h-12 text-white" />
              </div>
              <span className="mt-6 text-xs font-medium text-white/75">
                Tap frame to simulate QR scan
              </span>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-2.5 text-center">
          <p className="text-sm text-[#526480]">Point the camera at the QR code on the bin.</p>
          <button
            type="button"
            onClick={() => onNavigate('waste_details')}
            className="w-full h-13 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-bold text-base transition"
          >
            Enter ID manually
          </button>
        </div>
      </div>
    );
  }

  // 10_Logged
  if (screen === 'logged') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between px-4 py-8">
        <h1 className="text-2xl font-bold text-[#0F2B5B]">Logged</h1>

        <div className="flex flex-col items-center text-center px-4">
          <div className="w-24 h-24 rounded-full bg-[#FCEEF3] text-[#D81B60] flex items-center justify-center">
            <Check className="w-10 h-10 stroke-[2.5]" />
          </div>
          <h2 className="mt-6 text-[26px] font-bold text-[#0F2B5B]">Waste logged</h2>
          <p className="mt-2 text-[15px] text-[#526480] leading-snug max-w-[300px]">
            {lastLoggedSummary.binId} · {lastLoggedSummary.weightKg.toFixed(1)} kg{' '}
            {lastLoggedSummary.wasteType.toLowerCase()} is queued for the next collection.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-base transition"
          >
            Back to home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('log_waste')}
            className="w-full h-14 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-bold text-base transition"
          >
            Log another
          </button>
        </div>
      </div>
    );
  }

  // 11_Segregation_guide
  if (screen === 'segregation_guide') {
    return (
      <div className="min-h-screen bg-white">
        <BackHeader
          title="Segregation guide"
          subtitle="Know which container each item belongs in."
          onBack={onBack}
        />

        <div className="px-4 pb-8 space-y-2.5">
          {WASTE_TYPES_LIST.map((item) => {
            const isOpen = expandedGuide === item.type;
            const icon =
              item.shortName === 'Sharps' ? (
                <Pencil className="w-5 h-5" />
              ) : item.shortName === 'Pharmaceutical' ? (
                <Droplet className="w-5 h-5" />
              ) : (
                <Trash2 className="w-5 h-5" />
              );

            return (
              <div key={item.type} className="space-y-2">
                <ActionRowCard
                  tint={item.tint}
                  icon={icon}
                  title={item.shortName}
                  subtitle={item.guideSubtitle}
                  onClick={() => setExpandedGuide(isOpen ? null : item.type)}
                />
                {isOpen && (
                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#D8E2F0] space-y-2">
                    <ul className="space-y-1.5 text-sm text-[#0F2B5B] list-disc list-inside">
                      {item.rules.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectWasteType(item.type);
                        onNavigate('waste_details');
                      }}
                      className="mt-2 px-4 h-10 rounded-xl bg-[#D81B60] text-white text-xs font-bold"
                    >
                      Log {item.shortName} waste
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          <div className="mt-2 p-4 rounded-2xl bg-[#FDF2C9] text-[#0F2B5B] text-[14px] leading-snug">
            Never fill sharps boxes past the line. Seal at three-quarters full.
          </div>
        </div>
      </div>
    );
  }

  // 12_Request_pickup
  if (screen === 'request_pickup') {
    const handlePickupSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitting(true);
      try {
        await onRequestPickup({
          location: pickupLocation.trim() || 'Ward 4B, Block A',
          dateLabel: pickupDate === 'Pick date' && customDate ? customDate : pickupDate,
          timeSlot: pickupSlot,
          estimatedWeightKg: Math.max(1, Number(estimatedWeight) || 40),
        });
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Request pickup" onBack={onBack} />

          <form id="pickup-form" onSubmit={handlePickupSubmit} className="px-4 pt-1 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Pickup location
              </label>
              <input
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] focus:outline-none focus:border-[#1657A8]"
              />
            </div>

            <div>
              <p className="block text-sm font-semibold text-[#0F2B5B] mb-2">Date</p>
              <div className="flex flex-wrap items-center gap-2">
                {(['Today', 'Tomorrow', 'Pick date'] as const).map((d) => {
                  const active = pickupDate === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPickupDate(d)}
                      className={`px-4 h-10 rounded-full text-sm font-semibold border transition ${
                        active
                          ? 'bg-[#D81B60] text-white border-[#D81B60]'
                          : 'bg-white text-[#0F2B5B] border-[#CBD5E1]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              {pickupDate === 'Pick date' && (
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="mt-2.5 w-full h-11 px-3 rounded-xl border border-[#CBD5E1] text-sm text-[#0F2B5B]"
                />
              )}
            </div>

            <div>
              <p className="block text-sm font-semibold text-[#0F2B5B] mb-2">Time slot</p>
              <div className="flex flex-wrap items-center gap-2">
                {(['10:00', '14:30', '17:00'] as const).map((slot) => {
                  const active = pickupSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupSlot(slot)}
                      className={`px-4 h-10 rounded-full text-sm font-semibold border tabular-nums transition ${
                        active
                          ? 'bg-[#D81B60] text-white border-[#D81B60]'
                          : 'bg-white text-[#0F2B5B] border-[#CBD5E1]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Estimated weight (kg)
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                required
                value={estimatedWeight}
                onChange={(e) => setEstimatedWeight(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] tabular-nums focus:outline-none focus:border-[#1657A8]"
              />
            </div>
          </form>
        </div>

        <div className="p-4">
          <button
            type="submit"
            form="pickup-form"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-base transition disabled:opacity-60"
          >
            {submitting ? 'Requesting...' : 'Request pickup'}
          </button>
        </div>
      </div>
    );
  }

  // 13_GPS_tracking
  if (screen === 'gps_tracking') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Live tracking" onBack={onBack} />

          <div className="px-4 space-y-3">
            <TintedRouteMap onPinClick={() => onNavigate('facilities')} />

            <div className="bg-white border border-[#D8E2F0] rounded-2xl p-4 flex items-center gap-3.5">
              <IconTile tint="blue">
                <Truck className="w-5 h-5" />
              </IconTile>
              <div>
                <p className="text-[15px] font-bold text-[#0F2B5B]">Truck MW-204</p>
                <p className="text-sm text-[#526480]">Arriving in 12 min · 3.4 km away</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartCall('Truck MW-204 Driver', 'MW')}
                className="h-14 rounded-2xl bg-[#1657A8] hover:bg-[#134D96] text-white font-bold text-[15px] transition"
              >
                Call driver
              </button>
              <button
                type="button"
                onClick={() => onNavigate('delayed_collection')}
                className="h-14 rounded-2xl bg-[#EAB32E] hover:bg-[#DFAA24] text-[#0F2B5B] font-bold text-[15px] transition"
              >
                Report delay
              </button>
            </div>
          </div>
        </div>

        <BottomTabBar activeTab="track" onNavigate={onNavigate} />
      </div>
    );
  }

  // 14_Call_collectors
  if (screen === 'call_collectors') {
    return (
      <div className="min-h-screen bg-white">
        <BackHeader
          title="Call collectors"
          subtitle="Licensed collection teams for your facility."
          onBack={onBack}
        />

        <div className="px-4 pb-8 space-y-2.5">
          {COLLECTOR_TEAMS.map((team) => (
            <ActionRowCard
              key={team.id}
              tint={team.tint}
              icon={<Phone className="w-5 h-5" />}
              title={team.name}
              subtitle={team.subtitle}
              onClick={() => onStartCall(team.name, team.initials)}
            />
          ))}
        </div>
      </div>
    );
  }

  // 15_Calling
  if (screen === 'calling') {
    const mins = String(Math.floor(callSeconds / 60)).padStart(2, '0');
    const secs = String(callSeconds % 60).padStart(2, '0');

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between px-4 py-8">
        <div />

        <div className="flex flex-col items-center text-center">
          <div className="w-28 h-28 rounded-full bg-[#EBF2FC] text-[#1657A8] flex items-center justify-center text-3xl font-bold">
            {activeCallTarget.initials}
          </div>
          <h1 className="mt-6 text-[26px] font-bold text-[#0F2B5B]">
            {activeCallTarget.name}
          </h1>
          <p className="mt-2 text-[15px] text-[#526480] tabular-nums">
            Connecting... {mins}:{secs}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition ${
                muted ? 'bg-[#0F2B5B] text-white' : 'bg-[#EBF2FC] text-[#1657A8]'
              }`}
            >
              {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            <button
              type="button"
              onClick={onBack}
              aria-label="End call"
              className="w-16 h-16 rounded-full bg-[#D81B60] hover:bg-[#C2185B] text-white flex items-center justify-center transition"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('call_collectors')}
            className="w-full h-14 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-bold text-base transition"
          >
            Back to collectors
          </button>
        </div>
      </div>
    );
  }

  // 16_Report_incident
  if (screen === 'report_incident') {
    return (
      <div className="min-h-screen bg-white">
        <BackHeader
          title="Report incident"
          subtitle="What happened? Reports go to your safety officer."
          onBack={onBack}
        />

        <div className="px-4 pb-8 space-y-2.5">
          <ActionRowCard
            tint="gold"
            icon={<Clock className="w-5 h-5" />}
            title="Delayed collection"
            subtitle="Pickup is late or missed"
            onClick={() => onNavigate('delayed_collection')}
          />
          <ActionRowCard
            tint="pink"
            icon={<Pencil className="w-5 h-5" />}
            title="Sharps injury"
            subtitle="Needle-stick or cut"
            onClick={() => onNavigate('sharps_injury')}
          />

          <div className="mt-2 p-4 rounded-2xl bg-[#FDECEF] text-[#9F1239] text-[14px] leading-snug">
            <strong>Injured now?</strong> Wash the wound, then seek medical care before reporting.
          </div>
        </div>
      </div>
    );
  }

  // 17_Delayed_collection
  if (screen === 'delayed_collection') {
    const handleDelaySubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitting(true);
      try {
        await onSubmitDelayReport({
          scheduledPickup: delayPickupTime.trim() || 'Today, 2:30 PM',
          location: delayLocation.trim() || 'Ward 4B, Block A',
          lateness: delayDuration,
          details: delayDetails.trim() || `${delayDuration} delay reported`,
        });
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Delayed collection" onBack={onBack} />

          <form id="delay-form" onSubmit={handleDelaySubmit} className="px-4 pt-1 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Scheduled pickup
              </label>
              <input
                type="text"
                value={delayPickupTime}
                onChange={(e) => setDelayPickupTime(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={delayLocation}
                onChange={(e) => setDelayLocation(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B]"
              />
            </div>

            <div>
              <p className="block text-sm font-semibold text-[#0F2B5B] mb-2">How late?</p>
              <div className="flex items-center gap-2">
                {(['1 hr', '3 hrs', 'Missed'] as const).map((opt) => {
                  const active = delayDuration === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDelayDuration(opt)}
                      className={`px-4 h-10 rounded-full text-sm font-semibold border transition ${
                        active
                          ? 'bg-[#D81B60] text-white border-[#D81B60]'
                          : 'bg-white text-[#0F2B5B] border-[#CBD5E1]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1.5">
                Details
              </label>
              <textarea
                rows={4}
                value={delayDetails}
                onChange={(e) => setDelayDetails(e.target.value)}
                placeholder="Describe the delay"
                className="w-full p-3.5 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B]"
              />
            </div>
          </form>
        </div>

        <div className="p-4">
          <button
            type="submit"
            form="delay-form"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-base transition disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit report'}
          </button>
        </div>
      </div>
    );
  }

  // 18_Sharps_injury
  if (screen === 'sharps_injury') {
    const handleSharpsSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitting(true);
      try {
        await onSubmitSharpsReport({
          dateTime: injuryDateTime.trim() || '13 Dec, 10:15',
          location: injuryLocation.trim() || 'Ward 4B',
          injuryType,
          description: injuryDescription.trim() || `${injuryType} incident reported`,
        });
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between">
        <div>
          <BackHeader title="Sharps injury" onBack={onBack} />

          <form id="sharps-form" onSubmit={handleSharpsSubmit} className="px-4 pt-1 space-y-3.5">
            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                Date and time
              </label>
              <input
                type="text"
                value={injuryDateTime}
                onChange={(e) => setInjuryDateTime(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                Location
              </label>
              <input
                type="text"
                value={injuryLocation}
                onChange={(e) => setInjuryLocation(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B]"
              />
            </div>

            <div>
              <p className="block text-sm font-semibold text-[#0F2B5B] mb-2">Injury type</p>
              <div className="flex items-center gap-2">
                {(['Needle-stick', 'Cut', 'Other'] as const).map((opt) => {
                  const active = injuryType === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setInjuryType(opt)}
                      className={`px-4 h-10 rounded-full text-sm font-semibold border transition ${
                        active
                          ? 'bg-[#D81B60] text-white border-[#D81B60]'
                          : 'bg-white text-[#0F2B5B] border-[#CBD5E1]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F2B5B] mb-1">
                What happened?
              </label>
              <textarea
                rows={4}
                value={injuryDescription}
                onChange={(e) => setInjuryDescription(e.target.value)}
                placeholder="Describe the incident"
                className="w-full p-3.5 rounded-xl border border-[#CBD5E1] text-[15px] text-[#0F2B5B] placeholder:text-[#64748B]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#FDF2C9] text-[#0F2B5B] text-sm">
              Seek medical review within 2 hours.
            </div>
          </form>
        </div>

        <div className="p-4">
          <button
            type="submit"
            form="sharps-form"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-base transition disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit report'}
          </button>
        </div>
      </div>
    );
  }

  // 19_Report_sent
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between px-4 py-8">
      <h1 className="text-2xl font-bold text-[#0F2B5B]">Report sent</h1>

      <div className="flex flex-col items-center text-center px-4">
        <div className="w-24 h-24 rounded-full bg-[#FDF2C9] text-[#785300] flex items-center justify-center">
          <Check className="w-10 h-10 stroke-[2.5]" />
        </div>
        <h2 className="mt-6 text-[26px] font-bold text-[#0F2B5B]">Report submitted</h2>
        <p className="mt-2 text-[15px] text-[#526480] leading-snug max-w-[300px]">
          Reference {lastReportRef}. Your safety officer has been notified.
        </p>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="w-full h-14 rounded-2xl bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-base transition"
        >
          Back to home
        </button>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="w-full h-14 rounded-2xl border border-[#1657A8] text-[#1657A8] hover:bg-[#EBF2FC] font-bold text-base transition"
        >
          View history
        </button>
      </div>
    </div>
  );
};
