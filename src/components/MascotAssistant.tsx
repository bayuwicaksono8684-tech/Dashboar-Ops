import { createPortal } from 'react-dom';

interface MascotAssistantProps {
  visible: boolean;
  onOpenQna: () => void;
}

export function MascotAssistant({ visible, onOpenQna }: MascotAssistantProps) {
  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] right-6 sm:bottom-5 sm:right-14 z-[999] pointer-events-none select-none"
      aria-live="polite"
    >
      <div className="mascot-patrol-track relative flex flex-col items-end sm:items-center">
        {/* Expressive floating greeting text (no white bubble box) */}
        <div
          aria-hidden="true"
          className="mascot-expressive-wrap pointer-events-none mb-1 sm:mb-1.5 mr-0.5 sm:mr-0 text-right sm:text-center leading-[1.02] tracking-wide"
        >
          <span className="mascot-text-halo block text-[15px] sm:text-[20px] font-bold text-[#FCD34D] uppercase -rotate-3">
            Halo
          </span>
          <span className="mascot-text-sub block text-[11px] sm:text-[14.5px] font-bold text-white uppercase whitespace-nowrap rotate-1">
            Silahkan Bertanya!
          </span>
        </div>

        {/* Walking & Waving Mascot Button */}
        <button
          type="button"
          onClick={onOpenQna}
          aria-label="Halo silahkan bertanya — buka QNA Dashboard"
          className="relative pointer-events-auto group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <div className="mascot-body-motion relative">
            {/* Animated wave arcs beside raised hand (only visible when waving) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              fill="none"
              className="mascot-wave-arcs pointer-events-none absolute top-0 -right-1 sm:top-1 sm:-right-0.5 w-6 h-6 sm:w-8 sm:h-8 text-[#FCD34D] drop-shadow-[0_2px_3px_rgba(15,39,68,0.65)]"
            >
              <path
                d="M12 27c5-3.5 8-9 8-15.5"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M19 30c6.5-4.5 11-11.5 11-20.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>

            <img
              src="/assets/mascot-wave.png"
              alt="Asisten QNA Dashboard"
              draggable={false}
              className="block h-[96px] sm:h-[140px] w-auto aspect-[321/500] object-contain drop-shadow-[0_10px_18px_rgba(15,39,68,0.42)]"
            />
          </div>
        </button>
      </div>
    </div>,
    document.body
  );
}
