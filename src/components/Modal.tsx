import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  title,
  onClose,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl border border-[#E5E0D5] bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EDEAE2] px-5 py-4">
          <h3
            id="modal-title"
            className="text-lg font-bold text-[#111827] leading-snug"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F3F1EC] hover:text-[#111827] transition-colors focus-visible:outline-2 focus-visible:outline-[#064E3B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-3">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-[#EDEAE2] px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
