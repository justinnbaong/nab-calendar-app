import { fmtTime } from '../store';
import styles from './MonthView.module.css';

const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MAX_VISIBLE = 3;

export default function MonthView({ year, month, tasks, people, todayStr, onClickDay, onClickTask, onClickDayNumber }) {
  const firstDay     = new Date(year, month, 1).getDay();
  const daysInMonth  = new Date(year, month+1, 0).getDate();
  const prevDays     = new Date(year, month, 0).getDate();
  const totalCells   = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const byDate = {};
  tasks.forEach(t => { (byDate[t.date] ||= []).push(t); });
  Object.values(byDate).forEach(arr => arr.sort((a,b)=>(a.time||'99:99')>(b.time||'99:99')?1:-1));

  const cells = [];
  for(let i=0; i<totalCells; i++) {
    let date, isOther = false;
    if(i < firstDay) {
      date = new Date(year, month-1, prevDays - firstDay + i + 1); isOther = true;
    } else if(i < firstDay + daysInMonth) {
      date = new Date(year, month, i - firstDay + 1);
    } else {
      date = new Date(year, month+1, i - firstDay - daysInMonth + 1); isOther = true;
    }
    const ds = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const dayTasks = byDate[ds] || [];
    const shown    = dayTasks.slice(0, MAX_VISIBLE);
    const more     = dayTasks.length - MAX_VISIBLE;
    const isToday  = ds === todayStr;
    cells.push({ date, ds, isOther, dayTasks, shown, more, isToday });
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.headers}>
        {DAY_NAMES.map(d => <div key={d} className={styles.dayHeader}>{d}</div>)}
      </div>
      <div className={styles.grid}>
        {cells.map(({ date, ds, isOther, shown, more, isToday }) => (
          <div
            key={ds}
            className={`${styles.cell} ${isOther ? styles.other : ''}`}
            onClick={() => onClickDay(ds)}
          >
            <div
              className={`${styles.dayNum} ${isToday ? styles.today : ''}`}
              onClick={e => { e.stopPropagation(); onClickDayNumber && onClickDayNumber(ds, date); }}
              title="View day"
            >
              {date.getDate()}
            </div>
            <div className={styles.tasks}>
              {shown.map(t => {
                const person = people.find(p => p.id === t.personId);
                const color  = person?.color || '#64748b';
                return (
                  <div
                    key={t.id}
                    className={`${styles.chip} ${t.completed ? styles.done : ''}`}
                    style={{ background: color }}
                    onClick={e => { e.stopPropagation(); onClickTask(t.id); }}
                    title={t.title}
                  >
                    {t.time && <span className={styles.chipTime}>{fmtTime(t.time)}</span>}
                    {t.title}
                  </div>
                );
              })}
              {more > 0 && (
                <div className={styles.more} onClick={e => e.stopPropagation()}>
                  +{more} more
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
