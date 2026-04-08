import Modal from './Modal';
import { fmtDate, fmtTime } from '../store';
import styles from './TaskDetailModal.module.css';
import formStyles from './FormModal.module.css';

const PRIORITY_LABEL = { high:'🔴 High', medium:'🟡 Medium', low:'🟢 Low' };

export default function TaskDetailModal({ open, onClose, task, people, onEdit, onToggleComplete }) {
  if(!task) return null;
  const person = task.personId ? people.find(p => p.id === task.personId) : null;
  const color  = person?.color || '#64748b';

  return (
    <Modal open={open} onClose={onClose}>
      <div className={styles.header}>
        <div className={styles.colorDot} style={{ background: color }} />
        <div>
          <div className={styles.title}>{task.title}</div>
          {task.desc && <div className={styles.desc}>{task.desc}</div>}
        </div>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Date</span>
        <span>{fmtDate(task.date)}{task.time ? ' at ' + fmtTime(task.time) : ''}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Assigned</span>
        {person
          ? <span className={styles.badge}>
              <span className={styles.dot} style={{ background: person.color }} />
              {person.name}{person.role ? ` · ${person.role}` : ''}
            </span>
          : <span className={styles.muted}>Unassigned</span>}
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Priority</span>
        <span>{PRIORITY_LABEL[task.priority || 'medium']}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>Status</span>
        <span style={{ color: task.completed ? 'var(--success)' : 'var(--text-muted)' }}>
          {task.completed ? '✓ Completed' : 'In Progress'}
        </span>
      </div>

      <div className={formStyles.actions}>
        <button className={formStyles.secondary} onClick={onClose}>Close</button>
        <button className={formStyles.secondary} onClick={onToggleComplete}>
          {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
        </button>
        <button className={formStyles.primary} onClick={onEdit}>Edit</button>
      </div>
    </Modal>
  );
}
