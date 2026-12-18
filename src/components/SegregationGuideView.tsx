import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  SEGREGATION_SPECS,
  WASTE_CATEGORY_ORDER,
  WASTE_ITEM_GUIDE,
} from '../data/segregationRules';
import { WasteCategory } from '../types/waste';

interface SegregationGuideViewProps {
  onLogForCategory: (category: WasteCategory, itemHint?: string) => void;
}

export const SegregationGuideView: React.FC<SegregationGuideViewProps> = ({
  onLogForCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | WasteCategory>('all');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WASTE_ITEM_GUIDE.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.itemName.toLowerCase().includes(q) ||
        item.departmentOrigin.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  const keywordMatchCategory = useMemo<WasteCategory | null>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    for (const item of WASTE_ITEM_GUIDE) {
      if (item.keywords.some((kw) => q.includes(kw) || kw.includes(q))) {
        return item.category;
      }
    }
    return null;
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Interactive Triage Lookup */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Clinical Item Segregation Lookup
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search any clinical consumable, sharp, or specimen item to verify its required bin and treatment stream
            </p>
          </div>

          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type item e.g. IV tubing, scalpel, vial, glove..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
          </div>
        </div>

        {keywordMatchCategory && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-3.5 h-3.5 rounded-xs shrink-0"
                style={{ backgroundColor: SEGREGATION_SPECS[keywordMatchCategory].swatchHex }}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Recommended Stream: {SEGREGATION_SPECS[keywordMatchCategory].shortLabel} (
                  {SEGREGATION_SPECS[keywordMatchCategory].code})
                </p>
                <p className="text-xs text-slate-600">
                  {SEGREGATION_SPECS[keywordMatchCategory].containerType} —{' '}
                  {SEGREGATION_SPECS[keywordMatchCategory].disposalMethod}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLogForCategory(keywordMatchCategory, searchQuery.trim())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Log Item to {SEGREGATION_SPECS[keywordMatchCategory].code}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="mt-4 flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Categories
          </button>
          {WASTE_CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {SEGREGATION_SPECS[cat].shortLabel}
            </button>
          ))}
        </div>

        <div className="mt-4 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No preset clinical item matched &ldquo;{searchQuery}&rdquo;. Check the 5 waste stream protocols below or clear your search.
            </div>
          ) : (
            filteredItems.map((item) => {
              const spec = SEGREGATION_SPECS[item.category];
              return (
                <div
                  key={item.id}
                  className="p-4 bg-white hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: spec.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-slate-800">{spec.shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.departmentOrigin}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900">{item.itemName}</h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {item.containerSpec} — {item.handlingInstruction}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLogForCategory(item.category, item.itemName)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
                  >
                    Log Batch
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Color-Coded Disposal Matrix */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Biomedical Color-Coded Disposal Protocols
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Standardized 5-stream clinical containment, pre-treatment, and final disposal guidelines
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {WASTE_CATEGORY_ORDER.map((cat) => {
            const spec = SEGREGATION_SPECS[cat];
            return (
              <article
                key={spec.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-xs shrink-0"
                        style={{ backgroundColor: spec.swatchHex }}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {spec.shortLabel} — {spec.label}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">{spec.code}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onLogForCategory(spec.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Log {spec.code}
                    </button>
                  </div>

                  <dl className="mt-3 space-y-2 text-xs">
                    <div>
                      <dt className="font-medium text-slate-500">Containment</dt>
                      <dd className="text-slate-900 mt-0.5">{spec.containerType}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Handling & Treatment</dt>
                      <dd className="text-slate-900 mt-0.5">
                        {spec.treatmentProtocol} Final disposal: {spec.disposalMethod}.
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-xs font-semibold text-emerald-800">Accepted Materials</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc list-inside">
                        {spec.acceptedExamples.map((ex) => (
                          <li key={ex}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-red-700">Do Not Place Here</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc list-inside">
                        {spec.prohibitedExamples.map((ex) => (
                          <li key={ex}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
