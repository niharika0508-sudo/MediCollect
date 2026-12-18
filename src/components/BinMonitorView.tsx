import React, { useMemo, useState } from 'react';
import { Check, Plus, Truck, Weight } from 'lucide-react';
import { SEGREGATION_SPECS, WASTE_CATEGORY_ORDER } from '../data/segregationRules';
import { PickupSchedule, WasteBin, WasteCategory, WasteManifest } from '../types/waste';

interface BinMonitorViewProps {
  bins: WasteBin[];
  manifests: WasteManifest[];
  schedules: PickupSchedule[];
  loading: boolean;
  onLogWasteForBin: (bin: WasteBin) => void;
  onRequestPickup: (bin: WasteBin) => Promise<void>;
  onEmptyBin: (bin: WasteBin) => Promise<void>;
  onOpenAddBin: () => void;
  onSeedDemoData?: () => Promise<void>;
  isAuthenticated: boolean;
}

export const BinMonitorView: React.FC<BinMonitorViewProps> = ({
  bins,
  manifests,
  schedules,
  loading,
  onLogWasteForBin,
  onRequestPickup,
  onEmptyBin,
  onOpenAddBin,
  onSeedDemoData,
  isAuthenticated,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | WasteCategory>('all');
  const [busyBinId, setBusyBinId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const totalWeightKg = manifests.reduce((sum, m) => sum + m.weightKg, 0);
    const nearFullCount = bins.filter(
      (b) => b.currentWeightKg / b.capacityKg >= 0.75 || b.status === 'pickup_requested',
    ).length;
    const activeRoutes = schedules.filter((s) => s.status !== 'completed').length;
    const treatedOrDispatched = manifests.filter(
      (m) => m.status === 'treated' || m.status === 'dispatched' || m.status === 'pickup_scheduled',
    ).length;
    const custodyRate = manifests.length > 0 ? Math.round((treatedOrDispatched / manifests.length) * 100) : 100;
    return {
      totalWeightKg,
      nearFullCount,
      activeRoutes,
      custodyRate,
    };
  }, [bins, manifests, schedules]);

  const streamBreakdown = useMemo(() => {
    const totals: Record<WasteCategory, number> = {
      yellow: 0,
      red: 0,
      white: 0,
      blue: 0,
      black: 0,
    };
    for (const m of manifests) {
      totals[m.category] = (totals[m.category] || 0) + m.weightKg;
    }
    const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);
    return WASTE_CATEGORY_ORDER.map((cat) => {
      const weight = totals[cat];
      const pct = grandTotal > 0 ? (weight / grandTotal) * 100 : 0;
      return {
        spec: SEGREGATION_SPECS[cat],
        weight,
        pct,
      };
    });
  }, [manifests]);

  const filteredBins = useMemo(() => {
    if (selectedCategory === 'all') return bins;
    return bins.filter((b) => b.category === selectedCategory);
  }, [bins, selectedCategory]);

  const handleRequestPickup = async (bin: WasteBin) => {
    setBusyBinId(bin.id);
    try {
      await onRequestPickup(bin);
    } finally {
      setBusyBinId(null);
    }
  };

  const handleEmptyBin = async (bin: WasteBin) => {
    setBusyBinId(bin.id);
    try {
      await onEmptyBin(bin);
    } finally {
      setBusyBinId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-white border border-slate-200 rounded-xl p-4" />
          ))}
        </div>
        <div className="h-32 bg-white border border-slate-200 rounded-xl p-5" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 bg-white border border-slate-200 rounded-xl p-5" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <section aria-label="Operational KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Logged Waste Volume</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {metrics.totalWeightKg.toFixed(1)} <span className="text-sm font-normal text-slate-500">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">Across {manifests.length} chain-of-custody manifests</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Bins Above 75% Capacity</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {metrics.nearFullCount} <span className="text-sm font-normal text-slate-500">/ {bins.length} bins</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.nearFullCount > 0 ? 'Requires scheduled collection' : 'All ward stations nominal'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Collection Routes</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {metrics.activeRoutes}
          </p>
          <p className="mt-1 text-xs text-slate-500">Scheduled & in-transit dispatches</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Custody Transfer Rate</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {metrics.custodyRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Manifests verified beyond ward staging</p>
        </div>
      </section>

      {/* Segregation Stream Breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Segregation Volume by Waste Stream</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution of collected biomedical weight across color-coded treatment channels
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Total {metrics.totalWeightKg.toFixed(1)} kg
          </span>
        </div>

        <div className="h-3 w-full bg-slate-100 rounded-md overflow-hidden flex">
          {streamBreakdown.map((item) =>
            item.pct > 0 ? (
              <div
                key={item.spec.id}
                style={{ width: `${item.pct}%`, backgroundColor: item.spec.swatchHex }}
                className="h-full transition-all duration-200"
                title={`${item.spec.shortLabel}: ${item.weight.toFixed(1)} kg (${item.pct.toFixed(0)}%)`}
              />
            ) : null,
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-4 pt-3 border-t border-slate-100">
          {streamBreakdown.map((item) => (
            <div key={item.spec.id} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: item.spec.swatchHex }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-700 truncate">{item.spec.shortLabel}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {item.weight.toFixed(1)} kg{' '}
                <span className="text-xs font-normal text-slate-500">({item.pct.toFixed(0)}%)</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Ward Bin Monitor */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Ward Receptacles & Fill Levels</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Monitor live bin capacity by hospital unit and log sealed bags directly to a station
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Streams
              </button>
              {WASTE_CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {SEGREGATION_SPECS[cat].code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenAddBin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Ward Bin
            </button>
          </div>
        </div>

        {filteredBins.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h3 className="text-sm font-semibold text-slate-900">
              {bins.length === 0 ? 'No ward bins configured in this workspace' : 'No bins match this stream filter'}
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              {bins.length === 0
                ? 'Add a color-coded clinical bin station or load the standard 6-ward starter dataset to begin tracking.'
                : 'Switch back to All Streams or register a new bin for this biomedical category.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenAddBin}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Add Ward Bin
              </button>
              {bins.length === 0 && isAuthenticated && onSeedDemoData && (
                <button
                  type="button"
                  onClick={onSeedDemoData}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Load Sample Clinical Data
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredBins.map((bin) => {
              const spec = SEGREGATION_SPECS[bin.category];
              const pct = Math.min(100, Math.round((bin.currentWeightKg / bin.capacityKg) * 100));
              const isHigh = pct >= 75;
              const statusLabel =
                bin.status === 'pickup_requested'
                  ? 'Pickup Requested'
                  : isHigh
                    ? 'Near Capacity'
                    : 'Active';
              const statusTextClass =
                bin.status === 'pickup_requested'
                  ? 'text-red-700 font-medium'
                  : isHigh
                    ? 'text-amber-700 font-medium'
                    : 'text-emerald-700';

              return (
                <article
                  key={bin.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: spec.swatchHex }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{spec.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{bin.binCode}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-slate-900 truncate">
                          {bin.wardName}
                        </h3>
                      </div>

                      <span className={`text-xs whitespace-nowrap shrink-0 ${statusTextClass}`}>
                        {statusLabel}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline justify-between text-xs mb-1.5">
                        <span className="text-slate-500">
                          Load{' '}
                          <strong className="font-mono tabular-nums text-slate-900 font-semibold">
                            {bin.currentWeightKg.toFixed(1)}
                          </strong>{' '}
                          / <span className="font-mono tabular-nums">{bin.capacityKg} kg</span>
                        </span>
                        <span className="font-mono tabular-nums font-medium text-slate-700">{pct}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isHigh ? '#DC2626' : spec.swatchHex,
                          }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono tabular-nums">{bin.bagCount} sealed bags</span>
                        <span>{spec.disposalMethod.split(' ')[0]} channel</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLogWasteForBin(bin)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Weight className="w-3.5 h-3.5" />
                      Log Waste
                    </button>

                    <div className="flex items-center gap-2">
                      {bin.status !== 'pickup_requested' ? (
                        <button
                          type="button"
                          disabled={busyBinId === bin.id}
                          onClick={() => handleRequestPickup(bin)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Request Pickup
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyBinId === bin.id}
                          onClick={() => handleEmptyBin(bin)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark Emptied
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
