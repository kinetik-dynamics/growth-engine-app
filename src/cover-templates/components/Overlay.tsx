import type React from 'react';
import { createPortal } from 'react-dom';

/** Full-screen screens sit on top of everything, also the app's own dialogs. */
export const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  createPortal(
    <div className="tpl-root" style={{ position: 'fixed', inset: 0, zIndex: 80 }}>
      {children}
    </div>,
    document.body
  );
