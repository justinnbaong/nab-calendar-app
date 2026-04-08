import { useState } from 'react';
import { fmtDate, fmtTime, initials } from '../store';
import styles from './Sidebar.module.css';

export default function Sidebar({ people, tasks, onToggleVisibility, onEditPerson, onViewTask, onInlineRename }) {
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const todayStr = new Date().toISOString().slice(0,10);
  const upcoming = tasks
    .filter(t => !t.completed && t.date >= todayStr)
    .sort((a,b) => (a.date + (a.time||'')) > (b.date + (b.time||'')) ? 1 : -1)
    .slice(0, 8);

  function startEdit(e, p) {
    e.stopPropagation();
    setEditingId(p.id);
    setEditValue(p.name);
  }

  function commitEdit(id) {
    if(editValue.trim()) onInlineRename(id, editValue.trim());
    setEditingId(null);
  }

  function handleKeyDown(e, id) {
    if(e.key === 'Enter')  commitEdit(id);
    if(e.key === 'Escape') setEditingId(null);
  }

  return (
    <aside className={styles.sidebar}>
      {/* People */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Team Members</h3>
        {people.length === 0
          ? <p className={styles.empty}>No people yet. Add someone!</p>
          : people.map(p => (
            <div
              key={p.id}
              className={`${styles.person} ${p.visible !== false ? styles.active : ''}`}
              onClick={() => { if(editingId !== p.id) onToggleVisibility(p.id); }}
            >
              <div className={styles.avatar} style={{ background: p.color }}>
                {initials(p.name)}
              </div>
              <div className={styles.info}>
                {editingId === p.id
                  ? <input
                      className={styles.inlineInput}
                      value={editValue}
                      autoFocus
                      onChange={e => setEditValue(e.target.value)}
                      onBlur={() => commitEdit(p.id)}
                      onKeyDown={e => handleKeyDown(e, p.id)}
                      onClick={e => e.stopPropagation()}
                    />
                  : <div className={styles.name}>{p.name}</div>
                }
                {p.role && <div className={styles.role}>{p.role}</div>}
              </div>
              <button
                className={styles.editBtn}
                title="Edit name"
                onClick={e => editingId === p.id ? commitEdit(p.id) : startEdit(e, p)}
              >
                {editingId === p.id ? '✓' : '✏️'}
              </button>
              <button
                className={styles.settingsBtn}
                title="Edit full profile"
                onClick={e => { e.stopPropagation(); onEditPerson(p.id); }}
              >
                ⚙️
              </button>
              <span className={styles.check} onClick={e => { e.stopPropagation(); onToggleVisibility(p.id); }}>
                {p.visible !== false ? '●' : '○'}
              </span>
            </div>
          ))
        }
      </div>

      {/* Upcoming */}
      <div className={`${styles.section} ${styles.grow}`}>
        <h3 className={styles.sectionTitle}>Upcoming Tasks</h3>
        {upcoming.length === 0
          ? <p className={styles.empty}>No upcoming tasks.</p>
          : upcoming.map(t => {
            const person = people.find(p => p.id === t.personId);
            const color  = person?.color || '#64748b';
            return (
              <div
                key={t.id}
                className={styles.upcomingTask}
                style={{ borderLeftColor: color }}
                onClick={() => onViewTask(t.id)}
              >
                <div className={styles.upcomingTitle}>{t.title}</div>
                <div className={styles.upcomingMeta}>
                  {fmtDate(t.date)}{t.time ? ' · ' + fmtTime(t.time) : ''}
                  {person ? ' · ' + person.name : ''}
                </div>
              </div>
            );
          })
        }
      </div>
    </aside>
  );
}
