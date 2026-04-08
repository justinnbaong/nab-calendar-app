import { useState, useMemo } from 'react';
import { loadState, saveState, seedData, todayStr, uid } from './store';
import Sidebar from './components/Sidebar';
import MonthView from './components/MonthView';
import WeekView from './components/WeekView';
import DayView from './components/DayView';
import PersonModal from './components/PersonModal';
import TaskModal from './components/TaskModal';
import TaskDetailModal from './components/TaskDetailModal';
import AIChat from './components/AIChat';
import './App.css';
import styles from './App.module.css';

// ── Bootstrap ──────────────────────────────────────────────────────────────
const initial = (() => {
  const s = loadState();
  if(!s.people.length) { const d = seedData(); saveState(d); return d; }
  return s;
})();

export default function App() {
  const [people,  setPeople]  = useState(initial.people);
  const [tasks,   setTasks]   = useState(initial.tasks);
  const [view,    setView]    = useState('month');
  const [curDate, setCurDate] = useState(new Date());
  const [filter,  setFilter]  = useState('all');

  // Modals
  const [personModal, setPersonModal]   = useState({ open:false, id:null });
  const [taskModal,   setTaskModal]     = useState({ open:false, id:null, date:null, time:null });
  const [detailModal, setDetailModal]   = useState({ open:false, id:null });

  const today = todayStr();

  // ── Persist helpers ──────────────────────────────────────────────────────
  function updatePeople(next) { setPeople(next); saveState({ people:next, tasks }); }
  function updateTasks(next)  { setTasks(next);  saveState({ people, tasks:next }); }

  // ── Filtered tasks ───────────────────────────────────────────────────────
  const visibleIds = useMemo(() => new Set(people.filter(p=>p.visible!==false).map(p=>p.id)), [people]);
  const filteredTasks = useMemo(() =>
    tasks.filter(t => {
      if(filter !== 'all' && t.personId !== filter) return false;
      if(t.personId && !visibleIds.has(t.personId)) return false;
      return true;
    }), [tasks, filter, visibleIds]);

  // ── Navigation ───────────────────────────────────────────────────────────
  function navigate(dir) {
    setCurDate(prev => {
      if(view === 'month') return new Date(prev.getFullYear(), prev.getMonth()+dir, 1);
      if(view === 'day')   return new Date(prev.getTime() + dir*86400000);
      return new Date(prev.getTime() + dir*7*86400000);
    });
  }

  const calTitle = useMemo(() => {
    if(view === 'month') return curDate.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    if(view === 'day')   return curDate.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
    const s = new Date(curDate); s.setDate(curDate.getDate() - curDate.getDay());
    const e = new Date(s); e.setDate(s.getDate()+6);
    return `${s.toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${e.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`;
  }, [view, curDate]);

  const weekStart = useMemo(() => {
    const d = new Date(curDate); d.setDate(curDate.getDate() - curDate.getDay()); return d;
  }, [curDate]);

  // ── Person handlers ──────────────────────────────────────────────────────
  function savePerson(data) {
    const exists = people.find(p=>p.id===data.id);
    updatePeople(exists ? people.map(p=>p.id===data.id?data:p) : [...people,data]);
    setPersonModal({open:false,id:null});
  }
  function deletePerson() {
    const id = personModal.id;
    updateTasks(tasks.map(t=>t.personId===id?{...t,personId:null}:t));
    updatePeople(people.filter(p=>p.id!==id));
    setPersonModal({open:false,id:null});
  }
  function toggleVisibility(id) {
    updatePeople(people.map(p=>p.id===id?{...p,visible:p.visible===false}:p));
  }
  function inlineRename(id, name) {
    updatePeople(people.map(p=>p.id===id?{...p,name}:p));
  }

  // ── Task handlers ─────────────────────────────────────────────────────────
  function saveTask(data) {
    const exists = tasks.find(t=>t.id===data.id);
    updateTasks(exists ? tasks.map(t=>t.id===data.id?data:t) : [...tasks,data]);
    setTaskModal({open:false,id:null,date:null,time:null});
  }
  function deleteTask() {
    updateTasks(tasks.filter(t=>t.id!==taskModal.id));
    setTaskModal({open:false,id:null,date:null,time:null});
  }
  function toggleComplete(id) {
    updateTasks(tasks.map(t=>t.id===id?{...t,completed:!t.completed}:t));
    setDetailModal({open:false,id:null});
  }

  // ── AI action handler ──────────────────────────────────────────────────
  function applyAIActions(actions) {
    let nextPeople = [...people];
    let nextTasks  = [...tasks];
    for (const { tool, result } of actions) {
      if (!result?.ok) continue;
      if (tool === 'create_task')  nextTasks   = [...nextTasks, result.task];
      if (tool === 'update_task')  nextTasks   = nextTasks.map(t => t.id === result.task.id ? result.task : t);
      if (tool === 'delete_task')  nextTasks   = nextTasks.filter(t => t.id !== result.taskId);
      if (tool === 'add_person')   nextPeople  = [...nextPeople, result.person];
    }
    setPeople(nextPeople);
    setTasks(nextTasks);
    saveState({ people: nextPeople, tasks: nextTasks });
  }

  const editingPerson = people.find(p=>p.id===personModal.id) || null;
  const editingTask   = tasks.find(t=>t.id===taskModal.id)   || null;
  const viewingTask   = tasks.find(t=>t.id===detailModal.id) || null;

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <h1 className={styles.logo}>Nab <span>Calendar</span></h1>
        <div className={styles.headerActions}>
          <button className={styles.btnSecondary} onClick={()=>setPersonModal({open:true,id:null})}>+ Add Person</button>
          <button className={styles.btnPrimary}   onClick={()=>setTaskModal({open:true,id:null,date:null})}>+ New Task</button>
        </div>
      </header>

      <div className={styles.body}>
        {/* Sidebar */}
        <Sidebar
          people={people}
          tasks={tasks}
          onToggleVisibility={toggleVisibility}
          onEditPerson={id=>setPersonModal({open:true,id})}
          onViewTask={id=>setDetailModal({open:true,id})}
          onInlineRename={inlineRename}
        />

        {/* Main */}
        <div className={styles.main}>
          {/* Calendar nav */}
          <div className={styles.nav}>
            <button className={styles.btnIcon} onClick={()=>navigate(-1)}>←</button>
            <h2 className={styles.navTitle}>{calTitle}</h2>
            <button className={styles.btnIcon} onClick={()=>navigate(1)}>→</button>
            <button className={styles.btnSmall} onClick={()=>setCurDate(new Date())}>Today</button>
            <div className={styles.viewTabs}>
              {['day','week','month'].map(v=>(
                <button key={v} className={`${styles.viewTab} ${view===v?styles.activeTab:''}`} onClick={()=>setView(v)}>
                  {v.charAt(0).toUpperCase()+v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Filter bar */}
          <div className={styles.filterBar}>
            <span className={styles.filterLabel}>Filter:</span>
            {['all',...people.map(p=>p.id)].map(id=>{
              const person = people.find(p=>p.id===id);
              const label  = id==='all' ? 'All' : person?.name.split(' ')[0];
              const color  = id==='all' ? (filter==='all'?'var(--accent)':'') : (filter===id?(person?.color||''):'');
              return (
                <button
                  key={id}
                  className={`${styles.filterChip} ${filter===id?styles.activeChip:''}`}
                  style={{ background:color||undefined }}
                  onClick={()=>setFilter(id)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Calendar grid */}
          <div className={styles.grid}>
            {view==='month' && (
              <MonthView
                year={curDate.getFullYear()} month={curDate.getMonth()}
                tasks={filteredTasks} people={people} todayStr={today}
                onClickDay={ds=>setTaskModal({open:true,id:null,date:ds,time:null})}
                onClickTask={id=>setDetailModal({open:true,id})}
                onClickDayNumber={(ds, date)=>{ setCurDate(date); setView('day'); }}
              />
            )}
            {view==='week' && (
              <WeekView
                weekStart={weekStart}
                tasks={filteredTasks} people={people} todayStr={today}
                onClickSlot={(ds,time)=>setTaskModal({open:true,id:null,date:ds,time})}
                onClickTask={id=>setDetailModal({open:true,id})}
              />
            )}
            {view==='day' && (
              <DayView
                date={curDate}
                tasks={filteredTasks} people={people} todayStr={today}
                onClickSlot={(ds,time)=>setTaskModal({open:true,id:null,date:ds,time})}
                onClickTask={id=>setDetailModal({open:true,id})}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <PersonModal
        open={personModal.open}
        onClose={()=>setPersonModal({open:false,id:null})}
        person={editingPerson}
        onSave={savePerson}
        onDelete={deletePerson}
      />
      <TaskModal
        open={taskModal.open}
        onClose={()=>setTaskModal({open:false,id:null,date:null,time:null})}
        task={editingTask}
        people={people}
        defaultDate={taskModal.date}
        defaultTime={taskModal.time}
        onSave={saveTask}
        onDelete={deleteTask}
      />
      {/* AI Chat */}
      <AIChat people={people} tasks={tasks} onApplyActions={applyAIActions} />

      <TaskDetailModal
        open={detailModal.open}
        onClose={()=>setDetailModal({open:false,id:null})}
        task={viewingTask}
        people={people}
        onEdit={()=>{ setDetailModal({open:false,id:null}); setTaskModal({open:true,id:detailModal.id,date:null}); }}
        onToggleComplete={()=>toggleComplete(detailModal.id)}
      />
    </div>
  );
}
