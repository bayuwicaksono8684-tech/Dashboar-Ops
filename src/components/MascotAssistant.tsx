import { useState } from 'react';
import { X } from 'lucide-react';

interface MascotAssistantProps {
  visible: boolean;
  onOpenQna: () => void;
}

export function MascotAssistant({ visible, onOpenQna }: MascotAssistantProps) {
  const [bubbleHidden, setBubbleHidden] = useState(false);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-2.5 right-2.5 sm:bottom-4 sm:right-5 z-40 flex items-end gap-1.5 sm:gap-2 pointer-events-none select-none"
      aria-live="polite"
    >
      {/* Speech Bubble */}
      {!bubbleHidden && (
        <div className="relative mb-12 sm:mb-[78px] pointer-events-auto mascot-bubble-motion">
          <button
            type="button"
            onClick={onOpenQna}
            className="relative group block text-left rounded-2xl rounded-br-sm bg-white/95 hover:bg-white backdrop-blur-md border border-[#0F2744]/10 shadow-[0_14px_30px_-10px_rgba(15,39,68,0.34)] px-3 py-2 sm:px-3.5 sm:py-2.5 pr-6 sm:pr-7 transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
            aria-label="Halo silahkan bertanya — buka QNA Dashboard"
          >
            <span className="block text-[11px] sm:text-[12.5px] font-bold text-[#0F2744] leading-snug whitespace-nowrap">
              Halo silahkan bertanya
            </span>
            {/* Tail pointing toward mascot */}
            <span
              aria-hidden="true"
              className="absolute -right-[6px] bottom-[9px] w-3 h-3 bg-white/95 group-hover:bg-white border-r border-b border-[#0F2744]/10 rotate-[-45deg]"
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setBubbleHidden(true);
            }}
            aria-label="Sembunyikan sapaan"
            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#0F2744]/85 hover:bg-[#0F2744] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-3 w-3" strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Waving Mascot Button */}
      <button
        type="button"
        onClick={() => {
          setBubbleHidden(false);
          onOpenQna();
        }}
        aria-label="Buka QNA Dashboard"
        className="relative pointer-events-auto group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        {/* Subtle animated wave arcs beside raised hand */}
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="mascot-wave-arcs pointer-events-none absolute -top-0.5 right-0 sm:right-0.5 w-6 h-6 sm:w-8 sm:h-8 text-amber-400 drop-shadow-[0_1px_2px_rgba(15,39,68,0.4)]"
        >
          <path
            d="M14 26c4-3 7-8 7-14"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M20 29c6-4 10-11 10-19"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>

        <img
          src="/assets/mascot-wave.png"
          alt="Asisten QNA Dashboard melambaikan tangan"
          draggable={false}
          className="mascot-wave-motion h-[96px] sm:h-[144px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(15,39,68,0.38)]"
        />
      </button>
    </div>
  );
}
