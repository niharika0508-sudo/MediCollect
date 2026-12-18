import React, { useState } from 'react';
import { ArrowRight, Plus, Truck, X } from 'lucide-react';
import { SEGREGATION_SPECS, WASTE_CATEGORY_ORDER } from '../data/segregationRules';
import {
  PickupSchedule,
  ScheduleStatus,
  VALIDATION_LIMITS,
  WasteCategory,
} from '../types/waste';

interface PickupScheduleViewProps {
  schedules: PickupSchedule[];
  loading: boolean;
  onAdvanceStatus: (schedule: PickupSchedule, nextStatus: ScheduleStatus) => Promise<void>;
  onCreateSchedule: (input: {
    routeCode: string;
    facilityZone: string;
    vehicleNumber: string;
    driverName: string;
    categories: WasteCategory[];
    totalWeightKg: number;
    manifestCount: number;
    scheduledSlot: string;
  }) => Promise<void>;
}

const STATUS_DISPLAY: Record<ScheduleStatus, string> = {
  scheduled: 'Scheduled',
  in_transit: 'In Transit',
  completed: 'Completed',
};

export const PickupScheduleView: React.FC<PickupScheduleViewProps> = ({
  schedules,
  loading,
  onAdvanceStatus,
  onCreateSchedule,
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [routeCode, setRouteCode] = useState('RTE-WEST-PM');
  const [facilityZone, setFacilityZone] = useState('Surgical Suite & ICU Wing');
  const [vehicleNumber, setVehicleNumber] = useState('HZ-MED-305');
  const [driverName, setDriverName] = useState('Carlos Mendez');
  const [scheduledSlot, setScheduledSlot] = useState('Today, 17:30 - 18:30');
  const [selectedCategories, setSelectedCategories] = useState<WasteCategory[]>(['yellow', 'red']);
  const [totalWeightKg, setTotalWeightKg] = useState('24.5');
  const [manifestCount, setManifestCount] = useState('3');

  const toggleCategory = (cat: WasteCategory) => {
    setSelectedCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      return [...prev, cat];
    });
  };

  const handleAdvance = async (schedule: PickupSchedule, nextStatus: ScheduleStatus) => {
    setBusyId(schedule.id);
    try {
      await onAdvanceStatus(schedule, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!routeCode.trim() || !facilityZone.trim() || !driverName.trim()) {
      setErrorMsg('Please complete all required route fields.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateSchedule({
        routeCode: routeCode.trim(),
        facilityZone: facilityZone.trim(),
        vehicleNumber: vehicleNumber.trim(),
        driverName: driverName.trim(),
        categories: selectedCategories,
        totalWeightKg: Number(totalWeightKg) || 0,
        manifestCount: Math.round(Number(manifestCount) || 0),
        scheduledSlot: scheduledSlot.trim(),
      });
      setShowCreate(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save pickup schedule.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Biomedical Collection Routes & Dispatch
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate certified hazmat transport windows and track off-site treatment handoffs
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule Pickup Run
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 bg-white border border-slate-200 rounded-xl p-5" />
          ))}
        </div>
      ) : schedules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h3 className="text-sm font-semibold text-slate-900">No pickup runs scheduled</h3>
          <p className="mt-1 text-xs text-slate-500">
            Schedule an authorized hazmat vehicle dispatch to collect staged biomedical waste bags.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Schedule Pickup Run
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {schedules.map((sched) => {
            const statusColor =
              sched.status === 'completed'
                ? 'text-emerald-700 font-medium'
                : sched.status === 'in_transit'
                  ? 'text-blue-700 font-medium'
                  : 'text-amber-700 font-medium';

            return (
              <article
                key={sched.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono tabular-nums text-slate-500">
                        {sched.routeCode} · {sched.vehicleNumber}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-slate-900">
                        {sched.facilityZone}
                      </h3>
                    </div>
                    <span className={`text-xs whitespace-nowrap shrink-0 ${statusColor}`}>
                      {STATUS_DISPLAY[sched.status]}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2 text-xs border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Time Window</dt>
                      <dd className="font-mono tabular-nums text-slate-900 font-medium">
                        {sched.scheduledSlot}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Driver / Handler</dt>
                      <dd className="text-slate-900">{sched.driverName}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500">Estimated Load</dt>
                      <dd className="font-mono tabular-nums text-slate-900 font-medium">
                        {sched.totalWeightKg.toFixed(1)} kg · {sched.manifestCount} manifests
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    {sched.categories.map((cat) => (
                      <span key={cat} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: SEGREGATION_SPECS[cat].swatchHex }}
                          aria-hidden="true"
                        />
                        <span>{SEGREGATION_SPECS[cat].code}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Truck className="w-3.5 h-3.5" />
                    Hazmat Manifest
                  </span>

                  {sched.status === 'scheduled' && (
                    <button
                      type="button"
                      disabled={busyId === sched.id}
                      onClick={() => handleAdvance(sched, 'in_transit')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      Start Dispatch
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {sched.status === 'in_transit' && (
                    <button
                      type="button"
                      disabled={busyId === sched.id}
                      onClick={() => handleAdvance(sched, 'completed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      Complete Handoff
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {sched.status === 'completed' && (
                    <span className="text-xs text-slate-500 font-medium">Verified Complete</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showCreate && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-schedule-title"
        >
          <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-3 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 id="create-schedule-title" className="text-base font-semibold text-slate-900">
                Schedule Biomedical Pickup Run
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Route Code</label>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.ROUTE_CODE_MAX}
                    value={routeCode}
                    onChange={(e) => setRouteCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.VEHICLE_NUMBER_MAX}
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Facility Zone / Wards</label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.FACILITY_ZONE_MAX}
                  value={facilityZone}
                  onChange={(e) => setFacilityZone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Certified Driver</label>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.HANDLER_NAME_MAX}
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Time Window</label>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.SLOT_MAX}
                    value={scheduledSlot}
                    onChange={(e) => setScheduledSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Est. Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10000"
                    required
                    value={totalWeightKg}
                    onChange={(e) => setTotalWeightKg(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Manifest Count</label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={manifestCount}
                    onChange={(e) => setManifestCount(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <p className="block text-xs font-medium text-slate-700 mb-2">Covered Waste Streams</p>
                <div className="flex flex-wrap gap-2">
                  {WASTE_CATEGORY_ORDER.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    const spec = SEGREGATION_SPECS[cat];
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: spec.swatchHex }}
                          aria-hidden="true"
                        />
                        {spec.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
