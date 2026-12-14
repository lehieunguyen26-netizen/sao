import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Circle,
  Coins,
  Download,
  Heart,
  HeartPulse,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Search,
  Settings,
  Sparkles,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  INITIAL_FOODS,
  INITIAL_HEALTH,
  INITIAL_IDEAS,
  INITIAL_NOTES,
  INITIAL_TASKS,
  INITIAL_TOPICS,
  INITIAL_TXS,
  type Tab,
} from './data/previewStore';
import {
  CalendarView,
  FinanceView,
  FoodView,
  HealthView,
  IdeasView,
  KnowledgeView,
  SettingsView,
} from './components/ModuleViews';

const NAV: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'food', label: 'Quán ăn', icon: Utensils },
  { id: 'ideas', label: 'Kho ý tưởng', icon: Lightbulb },
  { id: 'health', label: 'Sức khỏe', icon: HeartPulse },
  { id: 'knowledge', label: 'Kho kiến thức', icon: BookOpen },
  { id: 'finance', label: 'Tài chính', icon: Wallet },
  { id: 'calendar', label: 'Lịch & Công việc', icon: CalendarCheck },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const W = 72;
  const H = 26;
  const coords = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * (W - 4) + 2;
      const y = H - 4 - ((v - min) / span) * (H - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none" aria-hidden="true">
      <polyline points={coords} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [displayName, setDisplayName] = useState('bạn');
  const [motionOn, setMotionOn] = useState(true);

  const [foods, setFoods] = useState(INITIAL_FOODS);
  const [ideas, setIdeas] = useState(INITIAL_IDEAS);
  const [health, setHealth] = useState(INITIAL_HEALTH);
  const [topics, setTopics] = useState(INITIAL_TOPICS);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [txs, setTxs] = useState(INITIAL_TXS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el || !motionOn) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      el.style.transform = `scale(1.035) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = -(e.clientX / window.innerWidth - 0.5) * 14;
      ty = -(e.clientY / window.innerHeight - 0.5) * 10;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [motionOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === 'Escape') setPalette(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const favFoods = foods.filter((f) => f.favorite).length || foods.length;
  const newIdeas = ideas.filter((i) => i.status === 'new').length;
  const latestH = health[0];
  const healthPct = latestH
    ? Math.round(
        ((Math.min(1, latestH.pushups / 50) +
          Math.min(1, latestH.steps / 8000) +
          Math.min(1, latestH.sleep / 7.5) +
          Math.min(1, latestH.workout / 30)) /
          4) *
          100
      )
    : 0;
  const inc = txs.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = txs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const financePct = inc > 0 ? `${Math.round(((inc - exp) / inc) * 100) >= 0 ? '+' : ''}${Math.round(((inc - exp) / inc) * 100)}%` : '0 đ';
  const todayTasks = tasks.filter((t) => t.date === '2026-12-14');

  const searchHits = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    const out: { label: string; sub: string; target: Tab }[] = [];
    foods.forEach((f) => f.name.toLowerCase().includes(q) && out.push({ label: f.name, sub: `Quán ăn · ${f.address}`, target: 'food' }));
    ideas.forEach((i) => i.title.toLowerCase().includes(q) && out.push({ label: i.title, sub: `Ý tưởng · ${i.category}`, target: 'ideas' }));
    notes.forEach((n) => n.title.toLowerCase().includes(q) && out.push({ label: n.title, sub: 'Kho kiến thức', target: 'knowledge' }));
    tasks.forEach((t) => t.title.toLowerCase().includes(q) && out.push({ label: t.title, sub: `Công việc · ${t.date}`, target: 'calendar' }));
    return out.slice(0, 8);
  }, [searchQ, foods, ideas, notes, tasks]);

  const sidebar = (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="pb-6 pt-2 text-center">
        <svg width="78" height="36" viewBox="0 0 96 44" fill="none" aria-hidden="true" className="mx-auto">
          <path d="M6 38 L28 15 L44 30 L58 8 L76 28 L90 38 Z" fill="#C6A66B" fillOpacity="0.22" />
          <path d="M6 38 L28 15 L43 29" stroke="#78634B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 38 L58 8 L90 38" stroke="#5A4936" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 8 L63 18 L57 22 L62 29" stroke="#C6A66B" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 38 Q48 33 82 38" stroke="#C6A66B" strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />
        </svg>
        <h1 className="mt-1.5 font-serif text-[22px] font-bold leading-[1.08] tracking-[0.12em] text-wood-dark">
          PERSONAL
          <span className="block text-[20px]">HUB</span>
        </h1>
      </div>

      <nav className="relative z-10 space-y-1.5">
        {NAV.map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setMenu(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                active
                  ? 'border-gold/40 bg-parchment/75 font-semibold text-wood-dark shadow-sm'
                  : 'border-transparent text-wood/85 hover:border-gold/25 hover:bg-parchment/40 hover:text-wood-dark'
              }`}
            >
              <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-wood-dark' : 'text-wood/65'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="relative z-10 mt-auto pb-6 pt-8 text-center">
        <p className="font-serif text-[17px] italic leading-snug text-wood-dark/90">
          Better Self
          <span className="block">A Greater Life</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen text-wood">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ivory">
        <div
          ref={layerRef}
          className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
          style={{ transform: 'scale(1.03)' }}
        >
          <img src="/son-thuy-panorama.png" alt="" className="h-full w-full object-cover object-center opacity-95 select-none" />
        </div>
        {motionOn && (
          <>
            <div
              className="sun-glow pointer-events-none absolute -top-10 right-[18%] h-[360px] w-[360px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(246,206,128,0.36) 0%, rgba(235,185,110,0.12) 48%, rgba(245,240,230,0) 75%)' }}
            />
            <div
              className="mist-a pointer-events-none absolute left-[-15%] top-[36%] h-28 w-[130%] opacity-60 blur-2xl"
              style={{ background: 'linear-gradient(90deg, rgba(245,240,230,0) 0%, rgba(255,252,245,0.65) 35%, rgba(255,252,245,0.5) 65%, rgba(245,240,230,0) 100%)' }}
            />
            <div className="bird absolute left-0" style={{ top: '12%', ['--dur' as string]: '76s', ['--delay' as string]: '-12s' }}>
              <svg width="26" height="13" viewBox="0 0 28 14" fill="none" stroke="#5A4936" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round">
                <path d="M1,9 Q8,1 14,7.5 Q20,1 27,9" />
              </svg>
            </div>
            <div className="bird absolute left-0" style={{ top: '16%', ['--dur' as string]: '76s', ['--delay' as string]: '-16s' }}>
              <svg width="19" height="10" viewBox="0 0 28 14" fill="none" stroke="#5A4936" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round">
                <path d="M1,9 Q8,1 14,7.5 Q20,1 27,9" />
              </svg>
            </div>
          </>
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(245,240,230,0.34) 0%, rgba(245,240,230,0.10) 42%, rgba(245,240,230,0.22) 100%)' }}
        />
      </div>

      <div className="relative z-10 min-h-screen lg:flex">
        <aside className="sidebar-glass sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto px-4 py-5 lg:block">
          {sidebar}
        </aside>

        <header className="glass sticky top-0 z-30 flex items-center justify-between gap-2 px-4 py-2.5 lg:hidden">
          <div>
            <p className="font-serif text-lg font-bold leading-none tracking-wide text-wood-dark">PERSONAL HUB</p>
            <p className="font-serif text-[11px] italic text-wood/75">Better Self · A Greater Life</p>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href="/personal-hub-complete.zip"
              download="personal-hub-complete.zip"
              className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-parchment/80 px-2.5 py-1 text-xs font-semibold text-wood-dark"
            >
              <Download className="h-3.5 w-3.5" /> Tải ZIP
            </a>
            <button className="rounded-lg p-1.5 text-wood" onClick={() => setMenu((v) => !v)} aria-label="Menu">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {menu && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-wood-dark/35" onClick={() => setMenu(false)} />
            <aside className="absolute inset-y-0 left-0 w-[17.5rem] border-r border-gold/45 bg-ivory px-4 py-5">{sidebar}</aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="hidden items-center justify-between gap-4 px-8 pt-6 lg:flex">
            <button
              onClick={() => setPalette(true)}
              className="glass flex w-full max-w-md items-center gap-2.5 rounded-full px-4 py-2 text-left text-sm text-wood/65 shadow-sm transition hover:border-gold/70"
            >
              <Search className="h-4 w-4 text-wood/60" />
              <span className="flex-1">Tìm kiếm mọi thứ…</span>
              <kbd className="rounded-md bg-parchment/60 px-2 py-0.5 text-[11px] font-medium text-wood/70">Ctrl + K</kbd>
            </button>

            <div className="flex items-center gap-3">
              <a
                href="/personal-hub-complete.zip"
                download="personal-hub-complete.zip"
                className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-wood-dark transition hover:border-gold/80 hover:bg-parchment/70"
              >
                <Download className="h-3.5 w-3.5 text-mountain-dark" /> Tải gói hoàn chỉnh (.zip)
              </a>
              <button onClick={() => setTab('calendar')} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-wood/75 hover:bg-ivory/70" aria-label="Thông báo">
                <Bell className="h-[18px] w-[18px]" />
              </button>
              <span className="h-5 w-px bg-wood/20" />
              <button onClick={() => setTab('settings')} className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 hover:bg-ivory/50">
                <span className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-gold/60 bg-jade/70 font-serif font-bold text-wood-dark">
                  {displayName.trim().charAt(0).toUpperCase() || 'B'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-wood/65" />
              </button>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl p-4 pb-16 sm:p-6 lg:px-8 lg:py-6">
            {tab === 'home' && (
              <div className="space-y-6">
                <header className="pt-1">
                  <h2 className="font-serif text-4xl font-bold tracking-tight text-wood-dark sm:text-[44px]">
                    Chào {displayName}! <span aria-hidden="true">👋</span>
                  </h2>
                  <p className="mt-1 font-serif text-lg italic text-wood/85 sm:text-xl">
                    Hãy cùng khám phá, sắp xếp và phát triển bản thân mỗi ngày…
                  </p>
                </header>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <button onClick={() => setTab('food')} className="card-paper flex flex-col justify-between gap-3 p-4 text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-parchment/85 text-wood-dark"><Utensils className="h-4 w-4" /></span>
                      <span className="text-sm font-medium text-wood-dark">Ẩm thực yêu thích</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="font-serif text-3xl font-bold leading-none text-wood-dark">{favFoods}</p>
                        <p className="mt-1 text-xs text-mountain-dark">↑ +{foods.length} đã lưu</p>
                      </div>
                      <MiniSparkline values={[2, 4, 3, 5, 6, 8, favFoods]} color="#6D9B84" />
                    </div>
                  </button>

                  <button onClick={() => setTab('ideas')} className="card-paper flex flex-col justify-between gap-3 p-4 text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold/25 text-gold-dark"><Lightbulb className="h-4 w-4" /></span>
                      <span className="text-sm font-medium text-wood-dark">Ý tưởng mới</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="font-serif text-3xl font-bold leading-none text-wood-dark">{newIdeas}</p>
                        <p className="mt-1 text-xs text-mountain-dark">{ideas.length} tổng ý tưởng</p>
                      </div>
                      <MiniSparkline values={[1, 2, 2, 3, 4, 3, ideas.length]} color="#6D9B84" />
                    </div>
                  </button>

                  <button onClick={() => setTab('health')} className="card-paper flex flex-col justify-between gap-3 p-4 text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cinnabar/15 text-cinnabar"><Heart className="h-4 w-4" /></span>
                      <span className="text-sm font-medium text-wood-dark">Sức khỏe hôm nay</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="font-serif text-3xl font-bold leading-none text-wood-dark">{healthPct}%</p>
                        <p className="mt-1 text-xs text-wood/65">{latestH?.pushups || 0} chống đẩy · {(latestH?.steps || 0).toLocaleString('vi-VN')} bước</p>
                      </div>
                      <MiniSparkline values={[60, 72, 68, 75, 80, 78, healthPct]} color="#5F7A70" />
                    </div>
                  </button>

                  <button onClick={() => setTab('finance')} className="card-paper flex flex-col justify-between gap-3 p-4 text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold/30 text-wood-dark"><Coins className="h-4 w-4" /></span>
                      <span className="text-sm font-medium text-wood-dark">Tài chính tháng này</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="font-serif text-3xl font-bold leading-none text-wood-dark">{financePct}</p>
                        <p className="mt-1 text-xs text-wood/70">Dư {Math.round((inc - exp) / 1000000 * 10) / 10} tr</p>
                      </div>
                      <MiniSparkline values={[5, 8, 6, 9, 10, 11, 12]} color="#C6A66B" />
                    </div>
                  </button>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="card-paper flex flex-col justify-between p-5 lg:col-span-7">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-wood-dark"><Sparkles className="h-4 w-4 text-gold-dark" /> Hành trình của bạn</h3>
                      <button onClick={() => setTab('knowledge')} className="inline-flex items-center gap-1 text-xs font-semibold text-wood-dark/80 hover:text-mountain-dark hover:underline">
                        Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="relative flex min-h-[210px] items-center overflow-hidden rounded-xl border border-gold/35 bg-ivory/60">
                      <img src="/journey-hero.jpg" alt="Hành trình của bạn" className="absolute inset-0 h-full w-full object-cover object-left" />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(90deg, rgba(245,240,230,0.02) 0%, rgba(245,240,230,0.45) 45%, rgba(245,240,230,0.94) 68%, rgba(245,240,230,0.98) 100%)' }}
                      />
                      <div className="relative z-10 ml-auto w-full p-5 text-center sm:w-[58%] sm:pr-6 sm:text-left">
                        <blockquote className="font-serif text-lg italic leading-relaxed text-wood-dark sm:text-[21px]">
                          “Mỗi ngày là một bước tiến gần hơn đến phiên bản tốt hơn của chính mình.”
                        </blockquote>
                      </div>
                    </div>
                  </div>

                  <div className="card-paper flex flex-col justify-between p-5 lg:col-span-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-wood-dark"><CalendarCheck className="h-4 w-4 text-wood-dark" /> Lịch hôm nay</h3>
                      <button onClick={() => setTab('calendar')} className="inline-flex items-center gap-1 text-xs font-semibold text-wood-dark/80 hover:text-mountain-dark hover:underline">
                        Xem lịch <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid flex-1 items-center gap-4 sm:grid-cols-12">
                      <div className="border-b border-gold/30 pb-3 text-center sm:col-span-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4 sm:text-left">
                        <p className="font-serif text-5xl font-bold leading-none text-wood-dark">14</p>
                        <p className="mt-2 font-serif text-lg font-semibold text-wood-dark">Thứ Hai</p>
                        <p className="text-xs text-wood/70">Tháng 12, 2026</p>
                      </div>

                      <div className="sm:col-span-7">
                        <ul className="space-y-3">
                          {todayTasks.map((t) => (
                            <li key={t.id} className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                                className="text-wood/45 transition hover:text-mountain-dark"
                              >
                                {t.done ? <CheckCircle2 className="h-4 w-4 text-mountain" /> : <Circle className="h-4 w-4" />}
                              </button>
                              <span className={`text-sm font-medium ${t.done ? 'line-through text-wood/45' : 'text-wood-dark'}`}>{t.title}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'food' && <FoodView foods={foods} setFoods={setFoods} />}
            {tab === 'ideas' && <IdeasView ideas={ideas} setIdeas={setIdeas} />}
            {tab === 'health' && <HealthView logs={health} setLogs={setHealth} />}
            {tab === 'knowledge' && <KnowledgeView topics={topics} setTopics={setTopics} notes={notes} setNotes={setNotes} />}
            {tab === 'finance' && <FinanceView txs={txs} setTxs={setTxs} />}
            {tab === 'calendar' && <CalendarView tasks={tasks} setTasks={setTasks} />}
            {tab === 'settings' && <SettingsView displayName={displayName} setDisplayName={setDisplayName} motionOn={motionOn} setMotionOn={setMotionOn} />}
          </main>
        </div>
      </div>

      {palette && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-wood-dark/35 p-4 pt-20" onClick={() => setPalette(false)}>
          <div className="card-paper w-full max-w-lg space-y-3 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-gold/40 pb-2">
              <Search className="h-4 w-4 text-mountain" />
              <input
                autoFocus
                className="flex-1 bg-transparent text-sm outline-none"
                placeholder="Tìm quán ăn, ý tưởng, ghi chú, công việc…"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
              />
              <button onClick={() => setPalette(false)} className="text-xs text-wood/60 hover:text-wood">ESC</button>
            </div>
            {searchHits.length === 0 ? (
              <p className="py-4 text-center text-xs text-wood/60">{searchQ.trim() ? 'Không tìm thấy kết quả phù hợp.' : 'Gõ từ khóa để tìm nhanh trong 8 mục.'}</p>
            ) : (
              <ul className="divide-y divide-gold/25">
                {searchHits.map((h, idx) => (
                  <li key={idx}>
                    <button
                      onClick={() => {
                        setTab(h.target);
                        setPalette(false);
                        setSearchQ('');
                      }}
                      className="flex w-full items-center justify-between py-2 text-left text-sm hover:bg-parchment/45"
                    >
                      <span className="font-semibold text-wood-dark">{h.label}</span>
                      <span className="text-xs text-wood/65">{h.sub}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
