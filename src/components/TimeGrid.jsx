import { useEffect, useRef, useState } from 'react';
import { fmtTime } from '../store';
import styles from './TimeGrid.module.css';

export const HOUR_H = 64; // px per hour
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function timeLabel(h) {
  if (h === 0)  return '12 AM';
  if (h < 12)   return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

function timeToTop(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return (h * 60 + m) / 60 * HOUR_H;
}

function getNowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

// Build a date string from a Date
export function ds(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

/**
 * days: [{ dateStr, label, sublabel, isToday }]
 */
export default function TimeGrid({ days, tasks, people, todayStr, onClickSlot, onClickTask }) {
  const [nowMin, setNowMin] = useState(getNowMinutes);
  const scrollRef = useRef(null);

  // tick every minute
  useEffect(() => {
    const id = setInterval(() => setNowMin(getNowMinutes()), 60_000);
    return () => clearInterval(id);
  }, []);

  // scroll to ~current time on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = Math.max(0, nowMin / 60 * HOUR_H - 120);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nowTop = nowMin / 60 * HOUR_H;

  return (
    <div className={styles.outer}>
      {/* ── Column headers (sticky) ── */}
      <div className={styles.headerRow}>
        <div className={styles.timeGutter} />
        {days.map(({ dateStr, label, sublabel, isToday }) => (
          <div key={dateStr} className={`${styles.colHeader} ${isToday ? styles.colHeaderToday : ''}`}>
            <span className={styles.colLabel}>{label}</span>
            <span className={`${styles.colSub} ${isToday ? styles.colSubToday : ''}`}>{sublabel}</span>
          </div>
        ))}
      </div>

      {/* ── All-day row (sticky) ── */}
      <div className={styles.allDayRow}>
        <div className={styles.timeGutter}><span className={styles.allDayText}>all‑day</span></div>
        {days.map(({ dateStr, isToday }) => {
          const allDay = tasks.filter(t => t.date === dateStr && !t.time);
          return (
            <div key={dateStr}
              className={`${styles.allDayCell} ${isToday ? styles.todayBg : ''}`}
              onClick={() => onClickSlot(dateStr, null)}>
              {allDay.map(t => {
                const p = people.find(x => x.id === t.personId);
                return (
                  <div key={t.id}
                    className={`${styles.allDayChip} ${t.completed ? styles.done : ''}`}
                    style={{ background: p?.color || '#64748b' }}
                    onClick={e => { e.stopPropagation(); onClickTask(t.id); }}>
                    {t.title}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* ── Scrollable grid ── */}
      <div className={styles.scrollArea} ref={scrollRef}>
        <div className={styles.gridInner} style={{ height: HOUR_H * 24 }}>

          {/* Time labels */}
          <div className={styles.timeCol}>
            {HOURS.map(h => (
              <div key={h} className={styles.timeLabel} style={{ top: h * HOUR_H }}>
                {h > 0 ? timeLabel(h) : ''}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map(({ dateStr, isToday }) => {
            const timedTasks = tasks.filter(t => t.date === dateStr && t.time);
            const isNowDay   = dateStr === todayStr;

            return (
              <div key={dateStr}
                className={`${styles.dayCol} ${isToday ? styles.todayBg : ''}`}
                onClick={e => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const scrollTop = scrollRef.current?.scrollTop || 0;
                  const y = e.clientY - rect.top + scrollTop;
                  const totalMins = Math.round((y / HOUR_H) * 60 / 15) * 15;
                  const hh = String(Math.floor(totalMins / 60) % 24).padStart(2, '0');
                  const mm = String(totalMins % 60).padStart(2, '0');
                  onClickSlot(dateStr, `${hh}:${mm}`);
                }}>

                {/* Hour lines */}
                {HOURS.map(h => (
                  <div key={h} className={styles.hourLine} style={{ top: h * HOUR_H }} />
                ))}
                {/* Half-hour lines */}
                {HOURS.map(h => (
                  <div key={`h${h}`} className={styles.halfLine} style={{ top: (h + 0.5) * HOUR_H }} />
                ))}

                {/* Timed tasks */}
                {timedTasks.map(t => {
                  const p   = people.find(x => x.id === t.personId);
                  const top = timeToTop(t.time);
                  return (
                    <div key={t.id}
                      className={`${styles.event} ${t.completed ? styles.done : ''}`}
                      style={{ top, background: p?.color || '#64748b' }}
                      onClick={e => { e.stopPropagation(); onClickTask(t.id); }}>
                      <div className={styles.eventTitle}>{t.title}</div>
                      <div className={styles.eventTime}>{fmtTime(t.time)}{p ? ` · ${p.name.split(' ')[0]}` : ''}</div>
                    </div>
                  );
                })}

                {/* Current time line */}
                {isNowDay && (
                  <div className={styles.nowLine} style={{ top: nowTop }}>
                    <div className={styles.nowDot} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
