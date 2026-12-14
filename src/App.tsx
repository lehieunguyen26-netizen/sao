import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Circle,
  Cloud,
  Coins,
  Heart,
  HeartPulse,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  createInitialHubState,
  formatVnDateShort,
  loadHubState,
  saveHubState,
  toIsoDate,
  type HubState,
  type PreviewFixedCost,
  type PreviewFood,
  type PreviewHealth,
  type PreviewIdea,
  type PreviewNote,
  type PreviewTask,
  type PreviewTopic,
  type PreviewTx,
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
  type HubActions,
} from './components/ModuleViews';
import { auth, googleProvider } from './lib/firebase';
import {
  cloudCreateFixedCost,
  cloudCreateIdea,
  cloudCreateTask,
  cloudCreateTopic,
  cloudCreateTx,
  cloudDeleteDoc,
  cloudDeleteTopicCascade,
  cloudSaveFood,
  cloudSaveNote,
  cloudToggleFixedCost,
  cloudToggleFoodFav,
  cloudToggleNotePin,
  cloudToggleTask,
  cloudUpdateIdeaStatus,
  cloudUpdateProfile,
  cloudUpsertHealth,
  ensureCloudProfile,
  subscribeUserHub,
  uploadHubStateToCloud,
} from './lib/cloudSync';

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

const QUOTES = [
  'Mỗi ngày là một bước tiến gần hơn đến phiên bản tốt hơn của chính mình.',
  'Tĩnh lặng giữa núi non giúp ta nghe rõ điều thực sự quan trọng.',
  'Kỷ luật nhỏ lặp lại mỗi ngày tạo nên thay đổi lớn lao theo năm tháng.',
  'Ghi lại một ý tưởng hôm nay là gieo một hạt mầm cho ngày mai.',
];

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const safeVals = values.length >= 2 ? values : [0, ...values];
  const min = Math.min(...safeVals);
  const max = Math.max(...safeVals);
  const span = max - min || 1;
  const W = 72;
  const H = 26;
  const coords = safeVals
    .map((v, i) => {
      const x = (i / (safeVals.length - 1)) * (W - 4) + 2;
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
  const [hub, setHub] = useState<HubState>(() => loadHubState());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const [tab, setTab] = useState<Tab>('home');
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickMode, setQuickMode] = useState<'task' | 'idea' | 'tx' | 'note'>('task');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [searchQ, setSearchQ] = useState('');

  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) return;
    let active = true;
    let unsubHub: (() => void) | null = null;
    setSyncBusy(true);
    ensureCloudProfile(user.uid, user.displayName || 'bạn')
      .then(() => {
        if (!active) return;
        unsubHub = subscribeUserHub(user.uid, (partial) => {
          setHub((prev) => ({ ...prev, ...partial }));
        });
      })
      .catch((err) => {
        console.error(err);
        setAuthNotice('Không thể kết nối dữ liệu đám mây lúc này.');
      })
      .finally(() => {
        if (active) setSyncBusy(false);
      });

    return () => {
      active = false;
      if (unsubHub) unsubHub();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!user) {
      saveHubState(hub);
    }
  }, [hub, user]);

  const handleSignIn = async () => {
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthNotice(`Tên miền "${host}" chưa được cấp phép đăng nhập Google. Vào Firebase Console → Authentication → Settings → Authorized domains để thêm "${host}".`);
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthNotice('Đăng nhập Google chưa thành công. Vui lòng thử lại.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setHub(loadHubState());
  };

  const uid = user?.uid || null;

  const actions: HubActions = useMemo(
    () => ({
      saveFood: (food: PreviewFood, isNew: boolean) => {
        if (uid) {
          void cloudSaveFood(uid, food, isNew);
        } else {
          setHub((p) => ({
            ...p,
            foods: isNew ? [food, ...p.foods] : p.foods.map((x) => (x.id === food.id ? food : x)),
          }));
        }
      },
      toggleFoodFav: (id: string, favorite: boolean) => {
        if (uid) {
          void cloudToggleFoodFav(uid, id, favorite);
        } else {
          setHub((p) => ({ ...p, foods: p.foods.map((x) => (x.id === id ? { ...x, favorite } : x)) }));
        }
      },
      deleteFood: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'foods', id);
        } else {
          setHub((p) => ({ ...p, foods: p.foods.filter((x) => x.id !== id) }));
        }
      },
      createIdea: (idea: PreviewIdea) => {
        if (uid) {
          void cloudCreateIdea(uid, idea);
        } else {
          setHub((p) => ({ ...p, ideas: [idea, ...p.ideas] }));
        }
      },
      updateIdeaStatus: (id: string, status: PreviewIdea['status']) => {
        if (uid) {
          void cloudUpdateIdeaStatus(uid, id, status);
        } else {
          setHub((p) => ({ ...p, ideas: p.ideas.map((x) => (x.id === id ? { ...x, status } : x)) }));
        }
      },
      deleteIdea: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'ideas', id);
        } else {
          setHub((p) => ({ ...p, ideas: p.ideas.filter((x) => x.id !== id) }));
        }
      },
      upsertHealth: (log: PreviewHealth) => {
        if (uid) {
          void cloudUpsertHealth(uid, log);
        } else {
          setHub((p) => ({
            ...p,
            health: [log, ...p.health.filter((x) => x.date !== log.date)].sort((a, b) => b.date.localeCompare(a.date)),
          }));
        }
      },
      deleteHealth: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'healthLogs', id);
        } else {
          setHub((p) => ({ ...p, health: p.health.filter((x) => x.id !== id) }));
        }
      },
      createTopic: (topic: PreviewTopic) => {
        if (uid) {
          void cloudCreateTopic(uid, topic);
        } else {
          setHub((p) => ({ ...p, topics: [...p.topics, topic] }));
        }
      },
      deleteTopic: (id: string) => {
        if (uid) {
          const relatedIds = hub.notes.filter((n) => n.topicId === id).map((n) => n.id);
          void cloudDeleteTopicCascade(uid, id, relatedIds);
        } else {
          setHub((p) => ({
            ...p,
            topics: p.topics.filter((x) => x.id !== id),
            notes: p.notes.filter((n) => n.topicId !== id),
          }));
        }
      },
      saveNote: (note: PreviewNote, isNew: boolean) => {
        if (uid) {
          void cloudSaveNote(uid, note, isNew);
        } else {
          setHub((p) => ({
            ...p,
            notes: isNew ? [note, ...p.notes] : p.notes.map((n) => (n.id === note.id ? note : n)),
          }));
        }
      },
      toggleNotePin: (id: string, pinned: boolean) => {
        if (uid) {
          void cloudToggleNotePin(uid, id, pinned);
        } else {
          setHub((p) => ({ ...p, notes: p.notes.map((x) => (x.id === id ? { ...x, pinned } : x)) }));
        }
      },
      deleteNote: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'notes', id);
        } else {
          setHub((p) => ({ ...p, notes: p.notes.filter((x) => x.id !== id) }));
        }
      },
      createTx: (tx: PreviewTx) => {
        if (uid) {
          void cloudCreateTx(uid, tx);
        } else {
          setHub((p) => ({ ...p, txs: [tx, ...p.txs] }));
        }
      },
      deleteTx: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'txs', id);
        } else {
          setHub((p) => ({ ...p, txs: p.txs.filter((x) => x.id !== id) }));
        }
      },
      createFixedCost: (fc: PreviewFixedCost) => {
        if (uid) {
          void cloudCreateFixedCost(uid, fc);
        } else {
          setHub((p) => ({ ...p, fixedCosts: [...p.fixedCosts, fc] }));
        }
      },
      toggleFixedCost: (id: string, active: boolean) => {
        if (uid) {
          void cloudToggleFixedCost(uid, id, active);
        } else {
          setHub((p) => ({ ...p, fixedCosts: p.fixedCosts.map((x) => (x.id === id ? { ...x, active } : x)) }));
        }
      },
      deleteFixedCost: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'fixedCosts', id);
        } else {
          setHub((p) => ({ ...p, fixedCosts: p.fixedCosts.filter((x) => x.id !== id) }));
        }
      },
      createTask: (task: PreviewTask) => {
        if (uid) {
          void cloudCreateTask(uid, task);
        } else {
          setHub((p) => ({ ...p, tasks: [...p.tasks, task] }));
        }
      },
      toggleTask: (id: string, done: boolean) => {
        if (uid) {
          void cloudToggleTask(uid, id, done);
        } else {
          setHub((p) => ({ ...p, tasks: p.tasks.map((x) => (x.id === id ? { ...x, done } : x)) }));
        }
      },
      deleteTask: (id: string) => {
        if (uid) {
          void cloudDeleteDoc(uid, 'tasks', id);
        } else {
          setHub((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== id) }));
        }
      },
    }),
    [uid, hub.notes]
  );

  useEffect(() => {
    const el = layerRef.current;
    if (!el || !hub.motionOn) return;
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
  }, [hub.motionOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === 'Escape') {
        setPalette(false);
        setQuickOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const now = new Date();
  const todayIso = toIsoDate(now);
  const currentYm = todayIso.slice(0, 7);
  const dayNum = now.getDate();
  const weekdayLabel = now.toLocaleDateString('vi-VN', { weekday: 'long' }).replace(/^\w/, (c) => c.toUpperCase());
  const monthYearLabel = `Tháng ${now.getMonth() + 1}, ${now.getFullYear()}`;
  const quote = QUOTES[dayNum % QUOTES.length];

  const favFoods = hub.foods.filter((f) => f.favorite).length || hub.foods.length;
  const newIdeas = hub.ideas.filter((i) => i.status === 'new').length;
  const latestH = hub.health[0];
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

  const monthTxs = hub.txs.filter((t) => t.date.startsWith(currentYm));
  const inc = monthTxs.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const exp =
    monthTxs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0) +
    hub.fixedCosts.filter((f) => f.active).reduce((s, f) => s + f.amount, 0);
  const financePct =
    inc > 0 ? `${Math.round(((inc - exp) / inc) * 100) >= 0 ? '+' : ''}${Math.round(((inc - exp) / inc) * 100)}%` : '0 đ';

  const todayTasks = hub.tasks.filter((t) => t.date === todayIso);
  const pendingToday = todayTasks.filter((t) => !t.done);
  const upcomingBills = hub.fixedCosts.filter((fc) => fc.active && fc.dayOfMonth >= dayNum && fc.dayOfMonth <= dayNum + 7);
  const alertCount = pendingToday.length + upcomingBills.length;

  const searchHits = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    const out: { label: string; sub: string; target: Tab }[] = [];
    hub.foods.forEach((f) => f.name.toLowerCase().includes(q) && out.push({ label: f.name, sub: `Quán ăn · ${f.address}`, target: 'food' }));
    hub.ideas.forEach((i) => i.title.toLowerCase().includes(q) && out.push({ label: i.title, sub: `Ý tưởng · ${i.category}`, target: 'ideas' }));
    hub.notes.forEach((n) => n.title.toLowerCase().includes(q) && out.push({ label: n.title, sub: 'Kho kiến thức', target: 'knowledge' }));
    hub.tasks.forEach((t) => t.title.toLowerCase().includes(q) && out.push({ label: t.title, sub: `Công việc · ${formatVnDateShort(t.date)}`, target: 'calendar' }));
    hub.txs.forEach((x) => x.title.toLowerCase().includes(q) && out.push({ label: x.title, sub: `Tài chính · ${x.amount.toLocaleString('vi-VN')} đ`, target: 'finance' }));
    return out.slice(0, 8);
  }, [searchQ, hub]);

  const submitQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const t = quickTitle.trim();
    if (quickMode === 'task') {
      actions.createTask({ id: `k_${Date.now()}`, title: t, date: todayIso, time: '09:00', priority: 'medium', done: false });
    } else if (quickMode === 'idea') {
      actions.createIdea({
        id: `i_${Date.now()}`,
        title: t,
        content: 'Ghi nhanh từ thanh công cụ.',
        category: 'Chung',
        priority: 'medium',
        status: 'new',
        date: formatVnDateShort(todayIso),
      });
    } else if (quickMode === 'tx') {
      const amt = Math.max(0, Math.round(Number(quickAmount) || 0));
      actions.createTx({ id: `x_${Date.now()}`, date: todayIso, kind: 'expense', category: 'Chi tiêu nhanh', title: t, amount: amt || 50000 });
    } else if (quickMode === 'note') {
      let targetTopic = hub.topics[0]?.id;
      if (!targetTopic) {
        targetTopic = `t_${Date.now()}`;
        if (uid) {
          await cloudCreateTopic(uid, { id: targetTopic, title: 'Ghi chú nhanh', description: 'Chủ đề tạo tự động.', color: '#829A91' });
        } else {
          actions.createTopic({ id: targetTopic, title: 'Ghi chú nhanh', description: 'Chủ đề tạo tự động.', color: '#829A91' });
        }
      }
      actions.saveNote(
        { id: `n_${Date.now()}`, topicId: targetTopic, title: t, content: '', tags: ['ghi-nhanh'], pinned: false, images: [], updatedAt: formatVnDateShort(todayIso) },
        true
      );
    }
    setQuickTitle('');
    setQuickAmount('');
    setQuickOpen(false);
  };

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

      <div className="relative z-10 mt-auto space-y-3 pb-6 pt-8 text-center">
        {!user && authReady && (
          <button
            onClick={handleSignIn}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/85 px-3 py-2 text-xs font-semibold text-wood-dark shadow-sm hover:bg-parchment"
          >
            <LogIn className="h-3.5 w-3.5 text-mountain-dark" /> Đăng nhập đồng bộ
          </button>
        )}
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
        {hub.motionOn && (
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
            {!user && authReady && (
              <button
                onClick={handleSignIn}
                className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-parchment/85 px-2.5 py-1.5 text-xs font-semibold text-wood-dark"
              >
                <LogIn className="h-3.5 w-3.5" /> Đồng bộ
              </button>
            )}
            <button
              onClick={() => setQuickOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-mountain px-3 py-1.5 text-xs font-semibold text-ivory"
            >
              <Plus className="h-3.5 w-3.5" /> Ghi nhanh
            </button>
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

            <div className="relative flex items-center gap-3">
              {user ? (
                <button
                  onClick={() => setTab('settings')}
                  className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-mountain-dark"
                  title={user.email || 'Đã đồng bộ đám mây'}
                >
                  <Cloud className="h-3.5 w-3.5" /> Đám mây
                </button>
              ) : (
                authReady && (
                  <button
                    onClick={handleSignIn}
                    className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-wood-dark hover:bg-parchment/70"
                  >
                    <LogIn className="h-3.5 w-3.5 text-mountain-dark" /> Đăng nhập Google
                  </button>
                )
              )}

              <button
                onClick={() => setQuickOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-mountain px-3.5 py-1.5 text-xs font-semibold text-ivory shadow-sm transition hover:bg-mountain-dark"
              >
                <Plus className="h-3.5 w-3.5" /> Ghi nhanh
              </button>

              <div className="relative">
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-wood/75 hover:bg-ivory/70"
                  aria-label="Thông báo"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {alertCount > 0 && (
                    <span className="absolute right-1 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cinnabar px-1 text-[10px] font-bold text-ivory">
                      {alertCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="card-paper absolute right-0 top-11 z-40 w-72 space-y-2 p-3.5 shadow-xl">
                    <div className="flex items-center justify-between border-b border-gold/25 pb-1.5">
                      <p className="font-serif text-sm font-bold text-wood-dark">Nhắc việc hôm nay</p>
                      <button onClick={() => setNotifOpen(false)} className="text-wood/50 hover:text-wood-dark"><X className="h-3.5 w-3.5" /></button>
                    </div>
                    {alertCount === 0 ? (
                      <p className="py-2 text-xs text-wood/65">Hôm nay mọi việc đều đã gọn gàng.</p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {pendingToday.map((t) => (
                          <li key={t.id} className="flex items-center justify-between rounded-lg bg-parchment/45 px-2.5 py-1.5">
                            <span className="truncate font-medium text-wood-dark">{t.title}</span>
                            <span className="ml-2 shrink-0 text-[10px] text-wood/60">{t.time}</span>
                          </li>
                        ))}
                        {upcomingBills.map((b) => (
                          <li key={b.id} className="flex items-center justify-between rounded-lg bg-gold/15 px-2.5 py-1.5">
                            <span className="truncate font-medium text-wood-dark">Đóng {b.title}</span>
                            <span className="ml-2 shrink-0 text-[10px] text-cinnabar">Ngày {b.dayOfMonth}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <span className="h-5 w-px bg-wood/20" />
              <button onClick={() => setTab('settings')} className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 hover:bg-ivory/50">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={hub.displayName} className="h-[34px] w-[34px] rounded-full border border-gold/60 object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-gold/60 bg-jade/70 font-serif font-bold text-wood-dark">
                    {hub.displayName.trim().charAt(0).toUpperCase() || 'B'}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5 text-wood/65" />
              </button>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl p-4 pb-16 sm:p-6 lg:px-8 lg:py-6">
            {authNotice && (
              <div className="card-paper mb-4 flex items-center justify-between gap-3 border-cinnabar/40 bg-ivory/95 p-3.5 text-xs text-wood-dark">
                <span>{authNotice}</span>
                <button onClick={() => setAuthNotice('')} className="shrink-0 font-semibold text-cinnabar hover:underline">Đóng</button>
              </div>
            )}

            {tab === 'home' && (
              <div className="space-y-6">
                <header className="pt-1">
                  <h2 className="font-serif text-4xl font-bold tracking-tight text-wood-dark sm:text-[44px]">
                    Chào {hub.displayName}! <span aria-hidden="true">👋</span>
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
                        <p className="mt-1 text-xs text-mountain-dark">↑ +{hub.foods.length} đã lưu</p>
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
                        <p className="mt-1 text-xs text-mountain-dark">{hub.ideas.length} tổng ý tưởng</p>
                      </div>
                      <MiniSparkline values={[1, 2, 2, 3, 4, 3, hub.ideas.length]} color="#6D9B84" />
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
                        <p className="mt-1 text-xs text-wood/70">Dư {Math.round(((inc - exp) / 1000000) * 10) / 10} tr</p>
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
                          “{quote}”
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
                        <p className="font-serif text-5xl font-bold leading-none text-wood-dark">{dayNum}</p>
                        <p className="mt-2 font-serif text-lg font-semibold text-wood-dark">{weekdayLabel}</p>
                        <p className="text-xs text-wood/70">{monthYearLabel}</p>
                      </div>

                      <div className="sm:col-span-7">
                        {todayTasks.length === 0 ? (
                          <p className="text-xs text-wood/65">Hôm nay chưa có việc nào. Bấm “+ Ghi nhanh” để thêm.</p>
                        ) : (
                          <ul className="space-y-3">
                            {todayTasks.slice(0, 4).map((t) => (
                              <li key={t.id} className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => actions.toggleTask(t.id, !t.done)}
                                  className="text-wood/45 transition hover:text-mountain-dark"
                                >
                                  {t.done ? <CheckCircle2 className="h-4 w-4 text-mountain" /> : <Circle className="h-4 w-4" />}
                                </button>
                                <span className={`text-sm font-medium ${t.done ? 'line-through text-wood/45' : 'text-wood-dark'}`}>{t.title}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'food' && <FoodView foods={hub.foods} actions={actions} />}
            {tab === 'ideas' && <IdeasView ideas={hub.ideas} actions={actions} />}
            {tab === 'health' && <HealthView logs={hub.health} actions={actions} />}
            {tab === 'knowledge' && <KnowledgeView topics={hub.topics} notes={hub.notes} actions={actions} />}
            {tab === 'finance' && <FinanceView txs={hub.txs} fixedCosts={hub.fixedCosts} actions={actions} />}
            {tab === 'calendar' && <CalendarView tasks={hub.tasks} actions={actions} />}
            {tab === 'settings' && (
              <SettingsView
                state={hub}
                userEmail={user?.email || null}
                syncBusy={syncBusy}
                onSaveProfile={(displayName, motionOn) => {
                  if (uid) {
                    void cloudUpdateProfile(uid, displayName, motionOn);
                  } else {
                    setHub((p) => ({ ...p, displayName, motionOn }));
                  }
                }}
                onSignInGoogle={handleSignIn}
                onSignOutGoogle={handleSignOut}
                onPushLocalToCloud={async () => {
                  if (!uid) return;
                  setSyncBusy(true);
                  try {
                    await uploadHubStateToCloud(uid, loadHubState());
                  } finally {
                    setSyncBusy(false);
                  }
                }}
                onRestoreBackup={async (next) => {
                  if (uid) {
                    setSyncBusy(true);
                    try {
                      await uploadHubStateToCloud(uid, next);
                    } finally {
                      setSyncBusy(false);
                    }
                  } else {
                    setHub(next);
                  }
                }}
                onResetDefaults={() => setHub(createInitialHubState())}
              />
            )}
          </main>
        </div>
      </div>

      {quickOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-wood-dark/35 p-4" onClick={() => setQuickOpen(false)}>
          <form className="card-paper w-full max-w-md space-y-3 p-5" onClick={(e) => e.stopPropagation()} onSubmit={submitQuick}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-wood-dark">Ghi nhanh vào Personal Hub</h3>
              <button type="button" onClick={() => setQuickOpen(false)} className="text-wood/60 hover:text-wood-dark"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
              {([['task', 'Công việc'], ['idea', 'Ý tưởng'], ['tx', 'Chi tiêu'], ['note', 'Ghi chú']] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setQuickMode(m)}
                  className={`rounded-xl border py-1.5 transition ${quickMode === m ? 'border-mountain bg-mountain text-ivory' : 'border-gold/50 bg-ivory text-wood'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              autoFocus
              required
              maxLength={160}
              className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none"
              placeholder={
                quickMode === 'task'
                  ? 'Tên việc cần làm hôm nay…'
                  : quickMode === 'idea'
                    ? 'Ý tưởng vừa nảy ra…'
                    : quickMode === 'tx'
                      ? 'Nội dung khoản chi…'
                      : 'Tiêu đề ghi chú mới…'
              }
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
            />
            {quickMode === 'tx' && (
              <input
                type="number"
                min={0}
                className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none"
                placeholder="Số tiền (đ), ví dụ: 50000"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
              />
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setQuickOpen(false)} className="rounded-xl border border-gold/50 px-3 py-1.5 text-xs font-semibold">Đóng</button>
              <button type="submit" className="rounded-xl bg-mountain px-4 py-1.5 text-xs font-semibold text-ivory">Lưu ngay</button>
            </div>
          </form>
        </div>
      )}

      {palette && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-wood-dark/35 p-4 pt-20" onClick={() => setPalette(false)}>
          <div className="card-paper w-full max-w-lg space-y-3 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-gold/40 pb-2">
              <Search className="h-4 w-4 text-mountain" />
              <input
                autoFocus
                className="flex-1 bg-transparent text-sm outline-none"
                placeholder="Tìm quán ăn, ý tưởng, ghi chú, giao dịch, công việc…"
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
