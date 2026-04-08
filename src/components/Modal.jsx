import { useEffect } from 'react';
import styles from './Modal.module.css';

export default function Modal({ open, onClose, children }) {
  useEffect(() => {
    const handler = e => { if(e.key === 'Escape') onClose(); };
    if(open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if(!open) return null;

  return (
    <div className={styles.overlay} onClick={e => { if(e.target === e.currentTarget) onClose(); }}>
      <div className={styles.modal}>{children}</div>
    </div>
  );
}
