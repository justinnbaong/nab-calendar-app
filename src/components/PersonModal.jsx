import { useState, useEffect } from 'react';
import Modal from './Modal';
import ColorPicker from './ColorPicker';
import { COLORS, uid } from '../store';
import styles from './FormModal.module.css';

export default function PersonModal({ open, onClose, person, onSave, onDelete }) {
  const [name, setName]   = useState('');
  const [role, setRole]   = useState('');
  const [color, setColor] = useState(COLORS[0]);

  useEffect(() => {
    if(open) {
      setName(person?.name  || '');
      setRole(person?.role  || '');
      setColor(person?.color || COLORS[0]);
    }
  }, [open, person]);

  function handleSave() {
    if(!name.trim()) { alert('Please enter a name.'); return; }
    onSave({ id: person?.id || uid(), name: name.trim(), role: role.trim(), color, visible: true });
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2>{person ? 'Edit Team Member' : 'Add Team Member'}</h2>

      <div className={styles.group}>
        <label>Full Name *</label>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Alex Johnson" />
      </div>
      <div className={styles.group}>
        <label>Role / Title</label>
        <input value={role} onChange={e=>setRole(e.target.value)} placeholder="e.g. Designer, Dev, Manager…" />
      </div>
      <div className={styles.group}>
        <label>Color Tag</label>
        <ColorPicker value={color} onChange={setColor} />
      </div>

      <div className={styles.actions}>
        <button className={styles.secondary} onClick={onClose}>Cancel</button>
        {person && <button className={styles.danger} onClick={onDelete}>Delete</button>}
        <button className={styles.primary} onClick={handleSave}>Save</button>
      </div>
    </Modal>
  );
}
