import TimeGrid, { ds } from './TimeGrid';

const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default function DayView({ date, tasks, people, todayStr, onClickSlot, onClickTask }) {
  const dateStr = ds(date);
  const days = [{
    dateStr,
    label:   DAY_NAMES[date.getDay()],
    sublabel: date.getDate(),
    isToday: dateStr === todayStr,
  }];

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
