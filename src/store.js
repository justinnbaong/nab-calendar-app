// ── Constants ──────────────────────────────────────────────────────────────
export const COLORS = [
  '#6366f1','#ec4899','#f97316','#eab308','#22c55e',
  '#14b8a6','#3b82f6','#8b5cf6','#ef4444','#06b6d4',
  '#a855f7','#84cc16','#f43f5e','#fb923c','#2dd4bf',
];

// ── Helpers ────────────────────────────────────────────────────────────────
export const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36);
export const initials = name => name.trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2);
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
export const fmtDate = d =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
export const fmtTime = t => {
  if(!t) return '';
  const [h,m] = t.split(':');
  const hr = +h; const ampm = hr >= 12 ? 'PM' : 'AM';
  return `${hr%12||12}:${m} ${ampm}`;
};

// ── Persistence ────────────────────────────────────────────────────────────
const KEY = 'nabcal';

export function loadState() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { people: d.people || [], tasks: d.tasks || [] };
  } catch { return { people: [], tasks: [] }; }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify({ people: state.people, tasks: state.tasks }));
}

// ── Seed data ──────────────────────────────────────────────────────────────
export function seedData() {
  const t = todayStr();
  const [y,m,d] = t.split('-').map(Number);
  const fmt = (y,m,d) => `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  return {
    people: [
      { id:'p1', name:'Alex Johnson', role:'Designer',  color:'#6366f1', visible:true },
      { id:'p2', name:'Sam Rivera',   role:'Developer', color:'#ec4899', visible:true },
      { id:'p3', name:'Jordan Lee',   role:'Manager',   color:'#f97316', visible:true },
    ],
    tasks: [
      { id:'t1', title:'Design Review',  desc:'Review new mockups with team', date:fmt(y,m,d),   time:'10:00', personId:'p1', priority:'high',   completed:false },
      { id:'t2', title:'Sprint Planning',desc:'Plan next 2-week sprint',      date:fmt(y,m,d+2), time:'09:00', personId:'p3', priority:'high',   completed:false },
      { id:'t3', title:'API Integration',desc:'',                             date:fmt(y,m,d+1), time:'14:00', personId:'p2', priority:'medium', completed:false },
      { id:'t4', title:'User Research',  desc:'',                             date:fmt(y,m,d+4), time:'',      personId:'p1', priority:'low',    completed:false },
      { id:'t5', title:'Deployment',     desc:'',                             date:fmt(y,m,d+5), time:'16:00', personId:'p2', priority:'high',   completed:false },
    ],
  };
}
