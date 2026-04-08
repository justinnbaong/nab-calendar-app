import { useState, useEffect } from 'react';
import Modal from './Modal';
import { uid, todayStr } from '../store';
import styles from './FormModal.module.css';

export default function TaskModal({ open, onClose, task, people, defaultDate, defaultTime, onSave, onDelete }) {
  const [title,    setTitle]    = useState('');
  const [desc,     setDesc]     = useState('');
  const [date,     setDate]     = useState('');
  const [time,     setTime]     = useState('');
  const [personId, setPersonId] = useState('');
  const [priority, setPriority] = useState('medium');

  useEffect(() => {
    if(open) {
      setTitle(task?.title    || '');
      setDesc(task?.desc      || '');
      setDate(task?.date      || defaultDate || todayStr());
      setTime(task?.time      || defaultTime || '');
      setPersonId(task?.personId || '');
      setPriority(task?.priority || 'medium');
    }
  }, [open, task, defaultDate]);

  function handleSave() {
    if(!title.trim() || !date) { alert('Title and date are required.'); return; }
    onSave({
      id: task?.id || uid(),
      completed: task?.completed || false,
      title: title.trim(), desc: desc.trim(),
      date, time, personId: personId || null, priority,
    });
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2>{task ? 'Edit Task' : 'New Task'}</h2>

      <div className={styles.group}>
        <label>Task Title *</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?" />
      </div>
      <div className={styles.group}>
        <label>Description</label>
        <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Optional details…" />
      </div>
      <div className={styles.row}>
        <div className={styles.group}>
          <label>Date *</label>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </div>
        <div className={styles.group}>
          <label>Time</label>
          <input type="time" value={time} onChange={e=>setTime(e.target.value)} />
        </div>
      </div>
      <div className={styles.row}>
        <div className={styles.group}>
          <label>Assigned To</label>
          <select value={personId} onChange={e=>setPersonId(e.target.value)}>
            <option value="">— Unassigned —</option>
            {people.map(p => (
              <option key={p.id} value={p.id}>{p.name}{p.role ? ` (${p.role})` : ''}</option>
            ))}
          </select>
        </div>
        <div className={styles.group}>
          <label>Priority</label>
          <select value={priority} onChange={e=>setPriority(e.target.value)}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.secondary} onClick={onClose}>Cancel</button>
        {task && <button className={styles.danger} onClick={onDelete}>Delete</button>}
        <button className={styles.primary} onClick={handleSave}>Save Task</button>
      </div>
    </Modal>
  );
}
