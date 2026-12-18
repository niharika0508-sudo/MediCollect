import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SEGREGATION_SPECS, WASTE_CATEGORY_ORDER } from '../data/segregationRules';
import { VALIDATION_LIMITS, WasteBin, WasteCategory } from '../types/waste';

interface LogWasteModalProps {
  open: boolean;
  mode: 'log_waste' | 'add_bin';
  bins: WasteBin[];
  initialBin?: WasteBin | null;
  initialCategory?: WasteCategory;
  initialNotes?: string;
  defaultHandlerName: string;
  onClose: () => void;
  onSubmitWaste: (input: {
    bin: WasteBin;
    weightKg: number;
    bagCount: number;
    disposalMethod: string;
    handlerName: string;
    notes: string;
  }) => Promise<void>;
  onSubmitBin: (input: {
    wardName: string;
    binCode: string;
    category: WasteCategory;
    capacityKg: number;
  }) => Promise<void>;
}

export const LogWasteModal: React.FC<LogWasteModalProps> = ({
  open,
  mode,
  bins,
  initialBin,
  initialCategory,
  initialNotes,
  defaultHandlerName,
  onClose,
  onSubmitWaste,
  onSubmitBin,
}) => {
  const [selectedBinId, setSelectedBinId] = useState<string>('');
  const [weightKg, setWeightKg] = useState('4.2');
  const [bagCount, setBagCount] = useState('1');
  const [handlerName, setHandlerName] = useState(defaultHandlerName || 'Clinical Staff');
  const [notes, setNotes] = useState('');

  const [wardName, setWardName] = useState('');
  const [binCode, setBinCode] = useState('');
  const [binCategory, setBinCategory] = useState<WasteCategory>('yellow');
  const [capacityKg, setCapacityKg] = useState('25');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setHandlerName(defaultHandlerName || 'Clinical Staff');
    setNotes(initialNotes || '');

    if (initialBin) {
      setSelectedBinId(initialBin.id);
    } else if (initialCategory) {
      const matchingBin = bins.find((b) => b.category === initialCategory) || bins[0];
      setSelectedBinId(matchingBin?.id || '');
      setBinCategory(initialCategory);
    } else {
      setSelectedBinId(bins[0]?.id || '');
    }
  }, [open, initialBin, initialCategory, initialNotes, bins, defaultHandlerName]);

  if (!open) return null;

  const selectedBin = bins.find((b) => b.id === selectedBinId) || null;
  const activeSpec = selectedBin ? SEGREGATION_SPECS[selectedBin.category] : SEGREGATION_SPECS[binCategory];

  const handleLogWasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedBin) {
      setErrorMsg('Please select or register a ward bin first.');
      return;
    }
    const parsedWeight = Number(weightKg);
    const parsedBags = Math.round(Number(bagCount));
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > VALIDATION_LIMITS.MAX_WEIGHT_KG) {
      setErrorMsg(`Weight must be between 0.1 and ${VALIDATION_LIMITS.MAX_WEIGHT_KG} kg.`);
      return;
    }
    if (!Number.isFinite(parsedBags) || parsedBags < 1 || parsedBags > VALIDATION_LIMITS.MAX_BAGS) {
      setErrorMsg(`Bag count must be between 1 and ${VALIDATION_LIMITS.MAX_BAGS}.`);
      return;
    }
    if (handlerName.trim().length < VALIDATION_LIMITS.HANDLER_NAME_MIN) {
      setErrorMsg('Please enter the certifying handler name.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitWaste({
        bin: selectedBin,
        weightKg: parsedWeight,
        bagCount: parsedBags,
        disposalMethod: activeSpec.disposalMethod.slice(0, VALIDATION_LIMITS.DISPOSAL_METHOD_MAX),
        handlerName: handlerName.trim().slice(0, VALIDATION_LIMITS.HANDLER_NAME_MAX),
        notes: notes.trim().slice(0, VALIDATION_LIMITS.NOTES_MAX),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save manifest.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddBinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (wardName.trim().length < VALIDATION_LIMITS.WARD_NAME_MIN) {
      setErrorMsg('Enter a valid ward or unit name.');
      return;
    }
    if (binCode.trim().length < VALIDATION_LIMITS.BIN_CODE_MIN) {
      setErrorMsg('Enter a bin asset code (e.g. ICU-YEL-02).');
      return;
    }
    const cap = Number(capacityKg);
    if (!Number.isFinite(cap) || cap <= 0 || cap > VALIDATION_LIMITS.MAX_WEIGHT_KG) {
      setErrorMsg(`Capacity must be between 1 and ${VALIDATION_LIMITS.MAX_WEIGHT_KG} kg.`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitBin({
        wardName: wardName.trim(),
        binCode: binCode.trim().toUpperCase(),
        category: binCategory,
        capacityKg: cap,
      });
      setWardName('');
      setBinCode('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register ward bin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
        <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-3 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 id="modal-title" className="text-base font-semibold text-slate-900">
            {mode === 'log_waste' ? 'Log Segregated Waste Batch' : 'Register Ward Waste Bin'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 text-slate-400 hover:text-slate-700 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'log_waste' ? (
          <form onSubmit={handleLogWasteSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Ward Receptacle
              </label>
              {bins.length === 0 ? (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  No ward bins exist yet. Close this dialog and add a Ward Bin first.
                </p>
              ) : (
                <select
                  value={selectedBinId}
                  onChange={(e) => setSelectedBinId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600"
                >
                  {bins.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.wardName} — {SEGREGATION_SPECS[b.category].shortLabel} ({b.binCode})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {selectedBin && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-2.5">
                <span
                  className="w-3 h-3 rounded-xs mt-0.5 shrink-0"
                  style={{ backgroundColor: activeSpec.swatchHex }}
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">
                    {activeSpec.shortLabel} · {activeSpec.containerType}
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    Treatment: {activeSpec.disposalMethod}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Batch Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={VALIDATION_LIMITS.MAX_WEIGHT_KG}
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sealed Bags / Boxes
                </label>
                <input
                  type="number"
                  min="1"
                  max={VALIDATION_LIMITS.MAX_BAGS}
                  required
                  value={bagCount}
                  onChange={(e) => setBagCount(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Certifying Handler
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.HANDLER_NAME_MAX}
                value={handlerName}
                onChange={(e) => setHandlerName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Segregation Notes (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={VALIDATION_LIMITS.NOTES_MAX}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Double-bagged isolation dressings, needle detached prior to seal"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || bins.length === 0}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Logging...' : 'Save Manifest'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAddBinSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Clinical Ward / Unit
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.WARD_NAME_MAX}
                  placeholder="e.g. Neonatal ICU"
                  value={wardName}
                  onChange={(e) => setWardName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Asset Bin Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.BIN_CODE_MAX}
                  placeholder="e.g. NICU-YEL-02"
                  value={binCode}
                  onChange={(e) => setBinCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Waste Stream Color
                </label>
                <select
                  value={binCategory}
                  onChange={(e) => setBinCategory(e.target.value as WasteCategory)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                >
                  {WASTE_CATEGORY_ORDER.map((cat) => (
                    <option key={cat} value={cat}>
                      {SEGREGATION_SPECS[cat].shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Max Capacity (kg)
                </label>
                <input
                  type="number"
                  min="5"
                  max={VALIDATION_LIMITS.MAX_WEIGHT_KG}
                  required
                  value={capacityKg}
                  onChange={(e) => setCapacityKg(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Registering...' : 'Register Ward Bin'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
