import { useEffect, useState, type ReactNode } from 'react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function BottomSheet({ isOpen, onClose, children, title, subtitle }: BottomSheetProps) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setClosing(false);
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen && !closing) return null;

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 250);
  };

  return (
    <div
      className={`sheet-overlay ${closing ? 'closing' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={`sheet ${closing ? 'closing' : ''}`}>
        <div className="sheet-handle" />
        <div className="sheet-body">
          {title && <div className="sheet-title">{title}</div>}
          {subtitle && <div className="sheet-subtitle">{subtitle}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
