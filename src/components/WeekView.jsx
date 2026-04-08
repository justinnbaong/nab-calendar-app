import TimeGrid, { ds } from './TimeGrid';

const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function WeekView({ weekStart, tasks, people, todayStr, onClickSlot, onClickTask }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const dateStr = ds(d);
    return {
      dateStr,
      label:    DAY_NAMES[d.getDay()],
      sublabel: d.getDate(),
      isToday:  dateStr === todayStr,
    };
  });

  return (
    <TimeGrid
      days={days}
      tasks={tasks}
      people={people}
      todayStr={todayStr}
      onClickSlot={onClickSlot}
      onClickTask={onClickTask}
    />
  );
}
