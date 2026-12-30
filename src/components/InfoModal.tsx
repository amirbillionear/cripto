import { memo, useEffect } from 'react';
import { X } from 'lucide-react';
import { MODAL_COPY } from '../data/zaplineData';

export type ModalKey = keyof typeof MODAL_COPY | null;

interface InfoModalProps {
  modalKey: ModalKey;
  onClose: () => void;
  onPrimaryAction: (key: keyof typeof MODAL_COPY) => void;
}

export const InfoModal = memo(function InfoModal({
  modalKey,
  onClose,
  onPrimaryAction,
}: InfoModalProps) {
  useEffect(() => {
    if (!modalKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalKey, onClose]);

  if (!modalKey) return null;
  const content = MODAL_COPY[modalKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zapline-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[480px] rounded-2xl bg-[#0d0a16]/96 border border-[#9312ff]/45 shadow-[0_24px_80px_rgba(147,18,255,0.28)] p-6 text-[#f7f7f8] text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-1px] left-[14%] right-[14%] h-[1.5px] zapline-top-beam rounded-full"
        />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="zapline-modal-title"
              className="font-display-grotesk text-[22px] font-bold text-[#f7f7f8]"
            >
              {content.title}
            </h2>
            <p className="mt-1.5 text-[14px] leading-[1.6] text-[#9b96a6]">
              {content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="p-1.5 rounded-full text-[#8b8988] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {content.items.map((item) => (
            <div
              key={item.heading}
              className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5"
            >
              <div className="text-[13.5px] font-semibold text-[#f7f7f8]">
                {item.heading}
              </div>
              <div className="mt-1 text-[12.5px] leading-[1.6] text-[#9b96a6]">
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="zapline-btn-dark px-5 py-2.5 rounded-full text-[13px] font-medium text-[#f7f7f8] cursor-pointer"
          >
            بستن
          </button>
          <button
            type="button"
            onClick={() => onPrimaryAction(modalKey)}
            className="zapline-btn-violet px-5 py-2.5 rounded-full text-[13px] font-semibold text-white cursor-pointer"
          >
            {content.primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
});
