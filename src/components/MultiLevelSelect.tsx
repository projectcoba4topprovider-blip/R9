import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface MultiLevelSelectProps {
  selected: string[];
  onChange: (next: string[]) => void;
}

const LEVEL_OPTIONS = [
  { value: 'รพศ.', label: 'โรงพยาบาลศูนย์ (รพศ.)', shortLabel: 'รพศ.' },
  { value: 'รพท.', label: 'โรงพยาบาลทั่วไป (รพท.)', shortLabel: 'รพท.' },
  { value: 'รพช.', label: 'โรงพยาบาลชุมชน (รพช.)', shortLabel: 'รพช.' },
] as const;

export function MultiLevelSelect({ selected, onChange }: MultiLevelSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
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
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggleLevel = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const buttonLabel =
    selected.length === 0 || selected.length === LEVEL_OPTIONS.length
      ? 'ระดับ รพ.: ทุกระดับ'
      : `ระดับ รพ.: ${selected.join(', ')}`;

  const isAll = selected.length === 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="เลือกระดับโรงพยาบาล (เลือกได้มากกว่า 1)"
        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none transition ${
          open
            ? 'border-[#00856A] bg-white text-slate-900 ring-2 ring-[#00856A]/15'
            : selected.length > 0 && selected.length < LEVEL_OPTIONS.length
              ? 'border-[#00856A]/50 bg-emerald-50/50 text-[#00856A]'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
        }`}
      >
        <span className="whitespace-nowrap">{buttonLabel}</span>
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
          className="absolute left-0 top-full z-50 mt-1.5 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="py-1">
            {/* All Option */}
            <button
              type="button"
              role="option"
              aria-selected={isAll}
              onClick={() => onChange([])}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition ${
                isAll
                  ? 'bg-sky-50 font-semibold text-[#003B73]'
                  : 'font-medium text-slate-700 hover:bg-slate-50'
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
              <span>ระดับ รพ.: ทุกระดับ</span>
            </button>

            <div className="my-1 h-px bg-slate-100" />

            {/* Multi-select Level Options */}
            {LEVEL_OPTIONS.map((opt) => {
              const checked = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => toggleLevel(opt.value)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition ${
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
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {selected.length > 0 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-1.5 text-[11px]">
              <span className="text-slate-500 tabular-nums">
                เลือกแล้ว {selected.length} ระดับ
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
