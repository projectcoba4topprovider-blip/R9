import { useEffect, useRef, useState } from 'react';
import { Type } from 'lucide-react';
import { usePortal, type FontSizeOption } from '../context/PortalContext';

const FONT_SIZE_OPTIONS: FontSizeOption[] = [12, 14, 15, 16, 18];

export function FontSizeControl() {
  const { fontSize, setFontSize, showToast } = usePortal();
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

  const handleSelect = (size: FontSizeOption) => {
    setFontSize(size);
    showToast(`ปรับขนาดตัวอักษรเป็น ${size} px`, 'บันทึกการตั้งค่าขนาดตัวอักษรเรียบร้อยแล้ว');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="ปรับขนาดตัวอักษร"
        title="ปรับขนาดตัวอักษร (Font Size)"
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
          open
            ? 'border-[#00856A] bg-emerald-50/70 text-[#00856A] ring-2 ring-[#00856A]/15'
            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
        }`}
      >
        <Type className="h-3.5 w-3.5 text-[#00856A]" />
        <span className="tabular-nums">{fontSize}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="ตั้งค่าขนาดฟอนต์"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl sm:w-80"
        >
          <div className="mb-3 flex items-center justify-between border-l-4 border-[#00856A] pl-2.5">
            <span className="text-xs font-bold tracking-wide text-[#00856A]">
              ขนาด FONT
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums">
              ปัจจุบัน {fontSize} px
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FONT_SIZE_OPTIONS.map((size) => {
              const active = fontSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSelect(size)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold tabular-nums transition ${
                    active
                      ? 'border-[#00856A] bg-[#00856A] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#00856A]/40 hover:bg-emerald-50/40'
                  }`}
                  style={{ fontSize: `${Math.max(11, Math.min(16, size - 1))}px` }}
                >
                  <span className="font-serif tracking-tight">T</span>
                  <span className="-ml-1 text-[0.78em] font-serif">T</span>
                  <span className="ml-0.5">{size}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
