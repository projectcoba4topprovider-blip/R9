import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { Hospital } from '../types/portal';

interface SearchableHospitalSelectProps {
  hospitals: Hospital[];
  provinceFilter: string[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

const PROVINCE_ORDER = ['นครราชสีมา', 'บุรีรัมย์', 'สุรินทร์', 'ชัยภูมิ'] as const;

export function SearchableHospitalSelect({
  hospitals,
  provinceFilter,
  selectedIds,
  onChange,
}: SearchableHospitalSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const scopedHospitals = useMemo(
    () =>
      provinceFilter.length === 0
        ? hospitals
        : hospitals.filter((h) => provinceFilter.includes(h.province)),
    [hospitals, provinceFilter],
  );

  const filteredHospitals = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scopedHospitals;
    return scopedHospitals.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.code.toLowerCase().includes(q) ||
        h.province.toLowerCase().includes(q) ||
        h.level.toLowerCase().includes(q),
    );
  }, [scopedHospitals, query]);

  const grouped = useMemo(() => {
    const provinces =
      provinceFilter.length === 0
        ? PROVINCE_ORDER
        : (PROVINCE_ORDER.filter((p) => provinceFilter.includes(p)) as readonly string[]);
    return provinces
      .map((prov) => ({
        province: prov,
        items: filteredHospitals.filter((h) => h.province === prov),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredHospitals, provinceFilter]);

  const allLabel =
    provinceFilter.length === 0
      ? `โรงพยาบาล: ทั้งหมด (${scopedHospitals.length} แห่ง)`
      : provinceFilter.length === 1
        ? `ทุก รพ. ใน จ.${provinceFilter[0]} (${scopedHospitals.length} แห่ง)`
        : `ทุก รพ. ใน ${provinceFilter.length} จังหวัด (${scopedHospitals.length} แห่ง)`;

  const selectedLabel = useMemo(() => {
    if (selectedIds.length === 0) return allLabel;
    if (selectedIds.length === 1) {
      const found = hospitals.find((h) => h.id === selectedIds[0]);
      return found ? found.name : allLabel;
    }
    return `โรงพยาบาล: เลือก ${selectedIds.length} แห่ง`;
  }, [selectedIds, hospitals, allLabel]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 0);
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggleHospital = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const isAll = selectedIds.length === 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="เลือกโรงพยาบาลในเขตหรือจังหวัดที่เลือก (เลือกได้มากกว่า 1)"
        className={`flex max-w-[230px] items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium outline-none transition sm:max-w-[260px] ${
          open
            ? 'border-[#00856A] bg-white text-slate-900 ring-2 ring-[#00856A]/15'
            : selectedIds.length > 0
              ? 'border-[#00856A]/50 bg-emerald-50/50 text-[#00856A]'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
        }`}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
            open ? 'rotate-180 text-[#00856A]' : 'text-slate-500'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 top-full z-50 mt-1.5 w-[290px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:left-auto sm:right-0 sm:w-[330px]"
        >
          {/* Search Input */}
          <div className="border-b border-slate-100 bg-slate-50/70 p-2">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="พิมพ์ชื่อ รพ., รหัส หรือจังหวัด..."
                aria-label="ค้นหารายชื่อโรงพยาบาล"
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-72 overflow-y-auto py-1">
            {!query.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={isAll}
                onClick={() => onChange([])}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition ${
                  isAll
                    ? 'bg-sky-50 font-semibold text-[#003B73]'
                    : 'font-semibold text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                    isAll
                      ? 'border-[#003B73] bg-[#003B73] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isAll && <Check className="h-3 w-3" />}
                </span>
                <span className="truncate">{allLabel}</span>
              </button>
            )}

            {grouped.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-slate-500">
                ไม่พบโรงพยาบาลที่ตรงกับ &ldquo;{query}&rdquo;
              </div>
            ) : (
              grouped.map((group) => (
                <div key={group.province} className="mt-1">
                  <div className="sticky top-0 bg-slate-50/95 px-3 py-1 text-[10px] font-bold tracking-wide text-slate-500 backdrop-blur-xs">
                    จ.{group.province} ({group.items.length} แห่ง)
                  </div>
                  {group.items.map((h) => {
                    const checked = selectedIds.includes(h.id);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        role="option"
                        aria-selected={checked}
                        onClick={() => toggleHospital(h.id)}
                        className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs transition ${
                          checked
                            ? 'bg-emerald-50/70 font-semibold text-[#00856A]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                            checked
                              ? 'border-[#00856A] bg-[#00856A] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate">{h.name}</p>
                          <p className="text-[10px] text-slate-400 tabular-nums">
                            {h.code} • {h.level}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-1.5 text-[11px]">
              <span className="text-slate-500 tabular-nums">
                เลือกแล้ว {selectedIds.length} แห่ง
              </span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="font-semibold text-[#003B73] hover:text-[#00856A] hover:underline"
              >
                ล้างตัวเลือก
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
