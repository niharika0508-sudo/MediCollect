import React, { useMemo, useState } from 'react';
import { ArrowRight, Download, Search, Trash2 } from 'lucide-react';
import { SEGREGATION_SPECS, WASTE_CATEGORY_ORDER } from '../data/segregationRules';
import { ManifestStatus, WasteCategory, WasteManifest } from '../types/waste';

interface ManifestsViewProps {
  manifests: WasteManifest[];
  loading: boolean;
  onAdvanceStatus: (manifest: WasteManifest, nextStatus: ManifestStatus) => Promise<void>;
  onDeleteManifest: (manifestId: string) => Promise<void>;
  onOpenLogModal: () => void;
}

const STATUS_LABELS: Record<ManifestStatus, string> = {
  segregated: 'Segregated',
  pickup_scheduled: 'Pickup Scheduled',
  dispatched: 'Dispatched',
  treated: 'Treated & Closed',
};

const NEXT_STATUS_ACTION: Record<ManifestStatus, { next: ManifestStatus; label: string } | null> = {
  segregated: { next: 'pickup_scheduled', label: 'Schedule Pickup' },
  pickup_scheduled: { next: 'dispatched', label: 'Mark Dispatched' },
  dispatched: { next: 'treated', label: 'Verify Treated' },
  treated: null,
};

export const ManifestsView: React.FC<ManifestsViewProps> = ({
  manifests,
  loading,
  onAdvanceStatus,
  onDeleteManifest,
  onOpenLogModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | WasteCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ManifestStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredManifests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return manifests.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.manifestCode.toLowerCase().includes(q) ||
        m.wardName.toLowerCase().includes(q) ||
        m.handlerName.toLowerCase().includes(q) ||
        m.disposalMethod.toLowerCase().includes(q)
      );
    });
  }, [manifests, searchQuery, categoryFilter, statusFilter]);

  const handleAdvance = async (manifest: WasteManifest, nextStatus: ManifestStatus) => {
    setBusyId(manifest.id);
    try {
      await onAdvanceStatus(manifest, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await onDeleteManifest(id);
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const headers = [
      'Manifest Code',
      'Ward',
      'Category',
      'Weight (kg)',
      'Bags',
      'Disposal Method',
      'Handler',
      'Status',
      'Logged At',
    ];
    const rows = filteredManifests.map((m) => [
      m.manifestCode,
      m.wardName,
      SEGREGATION_SPECS[m.category].shortLabel,
      m.weightKg.toFixed(2),
      String(m.bagCount),
      m.disposalMethod,
      m.handlerName,
      STATUS_LABELS[m.status],
      new Date(m.createdAtMs).toISOString(),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `biosort-manifests-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search manifest ID, ward, or handler..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by manifest status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ManifestStatus)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-600"
            >
              <option value="all">All Statuses</option>
              <option value="segregated">Segregated</option>
              <option value="pickup_scheduled">Pickup Scheduled</option>
              <option value="dispatched">Dispatched</option>
              <option value="treated">Treated & Closed</option>
            </select>

            <button
              type="button"
              onClick={exportCsv}
              disabled={filteredManifests.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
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
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {SEGREGATION_SPECS[cat].shortLabel}
            </button>
          ))}
        </div>
      </section>

      {/* High-density Ledger Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-10 bg-slate-100 rounded-md" />
            ))}
          </div>
        ) : filteredManifests.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-sm font-semibold text-slate-900">No manifests match your current filter</h3>
            <p className="mt-1 text-xs text-slate-500">
              Log a new sealed waste batch from any clinical ward or reset the search filters.
            </p>
            <button
              type="button"
              onClick={onOpenLogModal}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Log Waste Batch
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4 whitespace-nowrap">Manifest ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Ward / Station</th>
                  <th className="py-3 px-4 whitespace-nowrap">Stream</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Weight (kg)</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Bags</th>
                  <th className="py-3 px-4 whitespace-nowrap">Handler</th>
                  <th className="py-3 px-4 whitespace-nowrap">Custody Status</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredManifests.map((m) => {
                  const spec = SEGREGATION_SPECS[m.category];
                  const nextAction = NEXT_STATUS_ACTION[m.status];
                  const statusTone =
                    m.status === 'treated'
                      ? 'text-emerald-700 font-medium'
                      : m.status === 'dispatched'
                        ? 'text-blue-700 font-medium'
                        : m.status === 'pickup_scheduled'
                          ? 'text-amber-700 font-medium'
                          : 'text-slate-700 font-medium';

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                        {m.manifestCode}
                      </td>
                      <td className="py-3 px-4 text-slate-900 font-medium whitespace-nowrap">
                        {m.wardName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 text-slate-700">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: spec.swatchHex }}
                            aria-hidden="true"
                          />
                          <span>{spec.shortLabel}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right font-medium text-slate-900 whitespace-nowrap">
                        {m.weightKg.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                        {m.bagCount}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{m.handlerName}</td>
                      <td className={`py-3 px-4 whitespace-nowrap ${statusTone}`}>
                        {STATUS_LABELS[m.status]}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {nextAction && (
                            <button
                              type="button"
                              disabled={busyId === m.id}
                              onClick={() => handleAdvance(m, nextAction.next)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                            >
                              {nextAction.label}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() => handleDelete(m.id)}
                            aria-label={`Delete manifest ${m.manifestCode}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
