import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Cloud,
  CloudUpload,
  Dices,
  Download,
  ExternalLink,
  Heart,
  ImagePlus,
  LogIn,
  LogOut,
  MapPin,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  addDaysIso,
  compressImageFile,
  formatVnDateShort,
  safeHttpUrl,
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
} from '../data/previewStore';

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')} đ`;

export interface HubActions {
  saveFood: (food: PreviewFood, isNew: boolean) => void;
  toggleFoodFav: (id: string, favorite: boolean) => void;
  deleteFood: (id: string) => void;
  createIdea: (idea: PreviewIdea) => void;
  updateIdeaStatus: (id: string, status: PreviewIdea['status']) => void;
  deleteIdea: (id: string) => void;
  upsertHealth: (log: PreviewHealth) => void;
  deleteHealth: (id: string) => void;
  createTopic: (topic: PreviewTopic) => void;
  deleteTopic: (id: string) => void;
  saveNote: (note: PreviewNote, isNew: boolean) => void;
  toggleNotePin: (id: string, pinned: boolean) => void;
  deleteNote: (id: string) => void;
  createTx: (tx: PreviewTx) => void;
  deleteTx: (id: string) => void;
  createFixedCost: (fc: PreviewFixedCost) => void;
  toggleFixedCost: (id: string, active: boolean) => void;
  deleteFixedCost: (id: string) => void;
  createTask: (task: PreviewTask) => void;
  toggleTask: (id: string, done: boolean) => void;
  deleteTask: (id: string) => void;
}

/* ================= FOOD MAP ================= */
export function FoodView({ foods, actions }: { foods: PreviewFood[]; actions: HubActions }) {
  const [q, setQ] = useState('');
  const [meal, setMeal] = useState<string>('all');
  const [onlyFav, setOnlyFav] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [picked, setPicked] = useState<PreviewFood | null>(null);
  const [imgErr, setImgErr] = useState('');
  const [form, setForm] = useState({
    name: '',
    address: '',
    cuisine: '',
    price: '',
    meal: 'lunch' as PreviewFood['meal'],
    rating: 5,
    notes: '',
    imageUrl: '',
    mapsUrl: '',
  });

  const mealLabel: Record<PreviewFood['meal'], string> = {
    morning: 'Buổi sáng',
    lunch: 'Buổi trưa',
    evening: 'Buổi tối',
    late_night: 'Khuya',
  };

  const filtered = foods.filter(
    (f) =>
      (!onlyFav || f.favorite) &&
      (meal === 'all' || f.meal === meal) &&
      (!q.trim() || [f.name, f.address, f.cuisine, f.notes].some((s) => s.toLowerCase().includes(q.toLowerCase())))
  );

  const resetForm = () => {
    setForm({ name: '', address: '', cuisine: '', price: '', meal: 'lunch', rating: 5, notes: '', imageUrl: '', mapsUrl: '' });
    setEditingId(null);
    setOpenForm(false);
    setImgErr('');
  };

  const startEdit = (f: PreviewFood) => {
    setForm({
      name: f.name,
      address: f.address,
      cuisine: f.cuisine,
      price: f.price,
      meal: f.meal,
      rating: f.rating,
      notes: f.notes,
      imageUrl: f.imageUrl || '',
      mapsUrl: f.mapsUrl || '',
    });
    setEditingId(f.id);
    setOpenForm(true);
    setImgErr('');
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImgErr('');
      const compressed = await compressImageFile(file, 720, 0.65);
      setForm((p) => ({ ...p, imageUrl: compressed }));
    } catch (err) {
      setImgErr(err instanceof Error ? err.message : 'Không thể tải ảnh.');
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const cleanMaps = safeHttpUrl(form.mapsUrl) || undefined;
    const existing = editingId ? foods.find((x) => x.id === editingId) : undefined;
    actions.saveFood(
      {
        id: editingId || `f_${Date.now()}`,
        name: form.name.trim(),
        address: form.address.trim() || 'Đang cập nhật',
        cuisine: form.cuisine.trim() || 'Món ngon',
        price: form.price.trim() || '50.000 đ',
        meal: form.meal,
        rating: form.rating,
        favorite: existing?.favorite ?? false,
        notes: form.notes.trim(),
        imageUrl: form.imageUrl || undefined,
        mapsUrl: cleanMaps,
      },
      !editingId
    );
    resetForm();
  };

  const buildMapsHref = (f: PreviewFood) => {
    const explicit = safeHttpUrl(f.mapsUrl);
    if (explicit) return explicit;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.name} ${f.address}`)}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-wood-dark">Bản đồ ẩm thực</h2>
          <p className="text-sm text-wood/75">Lưu các quán ăn yêu thích, hình ảnh món ngon và mở nhanh bản đồ đường đi</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              const pool = filtered.length ? filtered : foods;
              if (pool.length) setPicked(pool[Math.floor(Math.random() * pool.length)]);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/85 px-3.5 py-2 text-xs font-semibold text-wood-dark hover:bg-parchment"
          >
            <Dices className="h-4 w-4" /> Hôm nay ăn gì?
          </button>
          <button
            onClick={() => {
              if (openForm && !editingId) resetForm();
              else {
                resetForm();
                setOpenForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark"
          >
            <Plus className="h-4 w-4" /> Thêm quán
          </button>
        </div>
      </div>

      {picked && (
        <div className="card-paper flex flex-wrap items-center justify-between gap-4 border-gold p-4">
          <div className="flex items-center gap-3">
            {picked.imageUrl && <img src={picked.imageUrl} alt={picked.name} className="h-16 w-20 rounded-xl border border-gold/40 object-cover" />}
            <div>
              <p className="text-xs font-semibold text-mountain-dark">Gợi ý ngẫu nhiên hôm nay</p>
              <p className="font-serif text-xl font-bold text-wood-dark">{picked.name} · {picked.cuisine}</p>
              <p className="text-xs text-wood/75">{picked.address} · {picked.price}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={buildMapsHref(picked)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-mountain px-3 py-1.5 text-xs font-semibold text-ivory hover:bg-mountain-dark"
            >
              Mở Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button onClick={() => setPicked(null)} className="text-xs font-semibold text-wood/70 hover:underline">Đóng</button>
          </div>
        </div>
      )}

      {openForm && (
        <form onSubmit={submit} className="card-paper grid gap-3 p-4 sm:grid-cols-2">
          <div className="flex items-center justify-between sm:col-span-2">
            <h3 className="font-serif text-lg font-bold text-wood-dark">{editingId ? 'Chỉnh sửa quán ăn' : 'Thêm địa điểm ẩm thực mới'}</h3>
            <button type="button" onClick={resetForm} className="text-wood/60 hover:text-wood-dark"><X className="h-4 w-4" /></button>
          </div>
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Tên quán *" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Địa chỉ" maxLength={200} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Loại món ăn" maxLength={80} value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} />
          <div className="flex gap-2">
            <select className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value as PreviewFood['meal'] })}>
              <option value="morning">Buổi sáng</option><option value="lunch">Buổi trưa</option><option value="evening">Buổi tối</option><option value="late_night">Khuya</option>
            </select>
            <input className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Giá tham khảo" maxLength={60} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Link Google Maps (tùy chọn)" maxLength={400} value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-wood/80">Đánh giá:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setForm({ ...form, rating: star })} className="p-0.5" aria-label={`${star} sao`}>
                <Star className={`h-4 w-4 ${star <= form.rating ? 'fill-gold text-gold' : 'text-gold/35'}`} />
              </button>
            ))}
          </div>
          <textarea rows={2} maxLength={600} className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none sm:col-span-2" placeholder="Ghi chú món ngon nên thử…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/80 px-3 py-1.5 text-xs font-semibold text-wood-dark">
                <ImagePlus className="h-4 w-4" /> {form.imageUrl ? 'Đổi ảnh quán' : 'Thêm ảnh món'}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
              {form.imageUrl && (
                <div className="flex items-center gap-2">
                  <img src={form.imageUrl} alt="Xem trước" className="h-10 w-14 rounded-lg border border-gold/50 object-cover" />
                  <button type="button" onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))} className="text-xs font-semibold text-cinnabar hover:underline">Xóa ảnh</button>
                </div>
              )}
              {imgErr && <span className="text-xs text-cinnabar">{imgErr}</span>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={resetForm} className="rounded-xl border border-gold/50 px-3 py-1.5 text-xs font-semibold">Hủy</button>
              <button type="submit" className="rounded-xl bg-mountain px-4 py-1.5 text-xs font-semibold text-ivory">{editingId ? 'Cập nhật' : 'Lưu địa điểm'}</button>
            </div>
          </div>
        </form>
      )}

      <div className="card-paper flex flex-wrap items-center gap-2 p-3.5">
        <input className="min-w-[180px] flex-1 rounded-xl border border-gold/50 bg-ivory/90 px-3 py-1.5 text-sm outline-none" placeholder="Tìm quán ăn, địa chỉ, món…" value={q} onChange={(e) => setQ(e.target.value)} />
        {(['all', 'morning', 'lunch', 'evening', 'late_night'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setMeal(k)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${meal === k ? 'border-mountain bg-mountain text-ivory' : 'border-gold/50 bg-ivory/80 text-wood'}`}
          >
            {k === 'all' ? 'Tất cả' : mealLabel[k]}
          </button>
        ))}
        <button
          onClick={() => setOnlyFav((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${onlyFav ? 'border-cinnabar bg-cinnabar/15 text-cinnabar' : 'border-gold/50 bg-ivory/80 text-wood'}`}
        >
          <Heart className={`h-3.5 w-3.5 ${onlyFav ? 'fill-cinnabar' : ''}`} /> Yêu thích
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card-paper p-8 text-center text-sm text-wood/70">Chưa có quán nào khớp bộ lọc. Hãy thêm quán yêu thích của bạn.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((f) => (
            <div key={f.id} className="card-paper flex flex-col justify-between overflow-hidden">
              {f.imageUrl && <img src={f.imageUrl} alt={f.name} className="h-40 w-full border-b border-gold/30 object-cover" />}
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-jade/45 px-2.5 py-0.5 text-[11px] font-semibold text-wood-dark">{mealLabel[f.meal]}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => actions.toggleFoodFav(f.id, !f.favorite)} className="p-1" aria-label="Yêu thích">
                        <Heart className={`h-4 w-4 ${f.favorite ? 'fill-cinnabar text-cinnabar' : 'text-wood/50'}`} />
                      </button>
                      <button onClick={() => startEdit(f)} className="p-1 text-wood/55 hover:text-mountain-dark" aria-label="Sửa">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => actions.deleteFood(f.id)} className="p-1 text-wood/50 hover:text-cinnabar" aria-label="Xóa">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-bold text-wood-dark">{f.name}</h3>
                  <p className="text-xs font-semibold text-mountain-dark">{f.cuisine}</p>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < f.rating ? 'fill-gold text-gold' : 'text-gold/40'}`} />
                    ))}
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-wood/80"><MapPin className="h-3.5 w-3.5 shrink-0 text-mountain" /> {f.address}</p>
                  <p className="mt-1 text-xs text-wood/75">Giá: {f.price}</p>
                  {f.notes && <p className="mt-2 rounded-lg bg-parchment/55 p-2 text-xs text-wood/85">{f.notes}</p>}
                </div>
                <div className="border-t border-gold/25 pt-2.5">
                  <a
                    href={buildMapsHref(f)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-mountain-dark hover:underline"
                  >
                    Xem đường đi Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= IDEA VAULT ================= */
export function IdeasView({ ideas, actions }: { ideas: PreviewIdea[]; actions: HubActions }) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | PreviewIdea['status']>('all');
  const [form, setForm] = useState({ title: '', content: '', category: 'Phát triển bản thân', priority: 'medium' as PreviewIdea['priority'] });
  const [showDetail, setShowDetail] = useState(false);

  const addIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    actions.createIdea({
      id: `i_${Date.now()}`,
      title: form.title.trim(),
      content: form.content.trim() || 'Ý tưởng mới được ghi nhận.',
      category: form.category.trim() || 'Chung',
      priority: form.priority,
      status: 'new',
      date: formatVnDateShort(toIsoDate(new Date())),
    });
    setForm({ title: '', content: '', category: 'Phát triển bản thân', priority: 'medium' });
    setShowDetail(false);
  };

  const statusLabel: Record<PreviewIdea['status'], string> = { new: 'Mới', in_progress: 'Đang thực hiện', completed: 'Hoàn thành' };
  const prioLabel: Record<PreviewIdea['priority'], string> = { high: 'Cao', medium: 'Vừa', low: 'Thấp' };
  const list = ideas.filter(
    (i) =>
      (filter === 'all' || i.status === filter) &&
      (!q.trim() || [i.title, i.content, i.category].some((s) => s.toLowerCase().includes(q.toLowerCase())))
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Kho ý tưởng</h2>
        <p className="text-sm text-wood/75">Ghi nhanh mọi suy nghĩ bất chợt và theo dõi tiến độ hiện thực hóa</p>
      </div>

      <form onSubmit={addIdea} className="card-paper space-y-3 p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none"
            placeholder="Ghi nhanh một ý tưởng mới…"
            maxLength={160}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <button
            type="button"
            onClick={() => setShowDetail((v) => !v)}
            className="rounded-xl border border-gold/60 bg-parchment/75 px-3 py-2 text-xs font-semibold text-wood-dark"
          >
            {showDetail ? 'Thu gọn' : 'Thêm chi tiết'}
          </button>
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">
            <Plus className="h-4 w-4" /> Thêm ý tưởng
          </button>
        </div>
        {showDetail && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Lĩnh vực / Danh mục" maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <select className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as PreviewIdea['priority'] })}>
              <option value="high">Ưu tiên Cao</option>
              <option value="medium">Ưu tiên Vừa</option>
              <option value="low">Ưu tiên Thấp</option>
            </select>
            <textarea rows={2} maxLength={2000} className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none sm:col-span-2" placeholder="Mô tả chi tiết hướng triển khai…" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
        )}
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <input className="min-w-[180px] flex-1 rounded-xl border border-gold/50 bg-ivory/90 px-3 py-1.5 text-sm outline-none" placeholder="Tìm ý tưởng…" value={q} onChange={(e) => setQ(e.target.value)} />
        {(['all', 'new', 'in_progress', 'completed'] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${filter === s ? 'border-mountain bg-mountain text-ivory' : 'border-gold/50 bg-ivory/80 text-wood'}`}>
            {s === 'all' ? 'Tất cả' : statusLabel[s]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <div key={i.id} className="card-paper flex flex-col justify-between gap-3 p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-wood-dark">{i.category}</span>
                <div className="flex items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${i.priority === 'high' ? 'bg-cinnabar/15 text-cinnabar' : 'bg-gold/25 text-wood-dark'}`}>Ưu tiên {prioLabel[i.priority]}</span>
                  <button onClick={() => actions.deleteIdea(i.id)} className="text-wood/50 hover:text-cinnabar" aria-label="Xóa ý tưởng">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-wood-dark">{i.title}</h3>
              <p className="mt-1 whitespace-pre-line text-xs text-wood/80">{i.content}</p>
            </div>
            <div className="flex items-center justify-between border-t border-gold/25 pt-2 text-[11px] text-wood/65">
              <span>{i.date}</span>
              {i.status === 'completed' ? (
                <span className="rounded-lg bg-mountain/15 px-2 py-0.5 text-[11px] font-semibold text-mountain-dark">Đã hoàn thành</span>
              ) : (
                <select
                  className="rounded-lg border border-gold/50 bg-ivory px-2 py-0.5 text-[11px] font-semibold text-wood-dark outline-none"
                  value={i.status}
                  onChange={(e) => actions.updateIdeaStatus(i.id, e.target.value as PreviewIdea['status'])}
                >
                  <option value="new">Mới</option><option value="in_progress">Đang thực hiện</option><option value="completed">Hoàn thành</option>
                </select>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= HEALTH ================= */
export function HealthView({ logs, actions }: { logs: PreviewHealth[]; actions: HubActions }) {
  const today = toIsoDate(new Date());
  const latest = logs[0];
  const [form, setForm] = useState({
    date: today,
    pushups: String(latest?.pushups ?? 40),
    steps: String(latest?.steps ?? 7500),
    sleep: String(latest?.sleep ?? 7.5),
    weight: String(latest?.weight ?? 65.5),
    workout: String(latest?.workout ?? 30),
    notes: '',
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDate = form.date || today;
    actions.upsertHealth({
      id: targetDate,
      date: targetDate,
      pushups: Math.max(0, Math.round(Number(form.pushups) || 0)),
      steps: Math.max(0, Math.round(Number(form.steps) || 0)),
      sleep: Math.max(0, Number(form.sleep) || 0),
      weight: Math.max(0, Number(form.weight) || 0),
      workout: Math.max(0, Math.round(Number(form.workout) || 0)),
      notes: form.notes.trim() || 'Đã cập nhật nhật ký rèn luyện.',
    });
    setForm((p) => ({ ...p, notes: '' }));
  };

  const recent7 = useMemo(() => logs.slice(0, 7).reverse(), [logs]);
  const maxSteps = Math.max(8000, ...recent7.map((l) => l.steps));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Sức khỏe & Rèn luyện</h2>
        <p className="text-sm text-wood/75">Theo dõi vận động, giấc ngủ và cân nặng mỗi ngày</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Chống đẩy', `${latest?.pushups || 0} cái`, 'Mục tiêu 50', Math.min(100, Math.round(((latest?.pushups || 0) / 50) * 100))],
          ['Bước chân', `${(latest?.steps || 0).toLocaleString('vi-VN')}`, 'Mục tiêu 8.000', Math.min(100, Math.round(((latest?.steps || 0) / 8000) * 100))],
          ['Giấc ngủ', `${latest?.sleep || 0} giờ`, 'Mục tiêu 7.5 giờ', Math.min(100, Math.round(((latest?.sleep || 0) / 7.5) * 100))],
          ['Tập luyện', `${latest?.workout || 0} phút`, `Cân nặng ${latest?.weight || 0} kg`, Math.min(100, Math.round(((latest?.workout || 0) / 30) * 100))],
        ].map(([k, v, sub, pct]) => (
          <div key={String(k)} className="card-paper space-y-2 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-wood/70">{k}</p>
              <span className="text-[11px] font-semibold text-mountain-dark">{pct}%</span>
            </div>
            <p className="font-serif text-2xl font-bold text-wood-dark">{v}</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-parchment">
              <div className="h-full rounded-full bg-mountain transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-[11px] text-wood/65">{sub}</p>
          </div>
        ))}
      </div>

      <form onSubmit={save} className="card-paper grid gap-3 p-4 sm:grid-cols-3 lg:grid-cols-7">
        <label className="text-xs font-semibold">Ngày<input type="date" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-2.5 py-1.5 text-sm" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label className="text-xs font-semibold">Chống đẩy<input type="number" min={0} max={5000} className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.pushups} onChange={(e) => setForm({ ...form, pushups: e.target.value })} /></label>
        <label className="text-xs font-semibold">Bước chân<input type="number" min={0} max={200000} className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} /></label>
        <label className="text-xs font-semibold">Giờ ngủ<input type="number" step="0.5" min={0} max={24} className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.sleep} onChange={(e) => setForm({ ...form, sleep: e.target.value })} /></label>
        <label className="text-xs font-semibold">Cân nặng (kg)<input type="number" step="0.1" min={0} max={400} className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></label>
        <label className="text-xs font-semibold">Tập (phút)<input type="number" min={0} max={1440} className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.workout} onChange={(e) => setForm({ ...form, workout: e.target.value })} /></label>
        <div className="flex items-end"><button type="submit" className="w-full rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">Lưu nhật ký</button></div>
        <input maxLength={500} className="rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm outline-none sm:col-span-3 lg:col-span-7" placeholder="Ghi chú trạng thái cơ thể hôm nay…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      </form>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card-paper p-5 lg:col-span-5">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Nhịp bước chân gần đây</h3>
          <div className="mt-4 flex h-36 items-end gap-2">
            {recent7.map((l) => {
              const hPct = Math.max(8, Math.round((l.steps / maxSteps) * 100));
              return (
                <div key={l.id} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] font-semibold text-wood/70">{Math.round(l.steps / 100) / 10}k</span>
                  <div className="flex h-24 w-full items-end rounded-lg bg-parchment/50 p-1">
                    <div className="w-full rounded-md bg-mountain transition-all" style={{ height: `${hPct}%` }} />
                  </div>
                  <span className="text-[10px] text-wood/65">{l.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card-paper p-5 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Lịch sử rèn luyện</h3>
          <ul className="mt-2 divide-y divide-gold/25">
            {logs.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="font-semibold text-wood-dark">{formatVnDateShort(l.date)}</span>
                  <span className="text-wood/85"> · {l.pushups} chống đẩy · {l.steps.toLocaleString('vi-VN')} bước · ngủ {l.sleep}h · {l.workout}p</span>
                  <p className="text-xs text-wood/65">{l.notes}</p>
                </div>
                <button onClick={() => actions.deleteHealth(l.id)} className="p-1 text-wood/45 hover:text-cinnabar" aria-label="Xóa nhật ký">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ================= KNOWLEDGE BASE ================= */
export function KnowledgeView({
  topics,
  notes,
  actions,
}: {
  topics: PreviewTopic[];
  notes: PreviewNote[];
  actions: HubActions;
}) {
  const [topicId, setTopicId] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [newTopic, setNewTopic] = useState({ title: '', description: '' });
  const [noteForm, setNoteForm] = useState<{ open: boolean; editId: string | null; title: string; content: string; tags: string; images: string[] }>({
    open: false,
    editId: null,
    title: '',
    content: '',
    tags: '',
    images: [],
  });
  const [zoomImg, setZoomImg] = useState<string | null>(null);
  const [imgErr, setImgErr] = useState('');
  const topic = topics.find((t) => t.id === topicId) || null;

  const addTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.title.trim()) return;
    const palette = ['#829A91', '#C6A66B', '#78634B', '#5F7A70'];
    actions.createTopic({
      id: `t_${Date.now()}`,
      title: newTopic.title.trim(),
      description: newTopic.description.trim() || 'Chủ đề kiến thức cá nhân.',
      color: palette[topics.length % palette.length],
    });
    setNewTopic({ title: '', description: '' });
  };

  const addImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setImgErr('');
    const remaining = 3 - noteForm.images.length;
    if (remaining <= 0) {
      setImgErr('Mỗi ghi chú đính kèm tối đa 3 ảnh.');
      return;
    }
    for (const f of files.slice(0, remaining)) {
      try {
        const compressed = await compressImageFile(f, 720, 0.65);
        setNoteForm((prev) => ({ ...prev, images: [...prev.images, compressed].slice(0, 3) }));
      } catch (err) {
        setImgErr(err instanceof Error ? err.message : 'Không thể đọc ảnh.');
      }
    }
  };

  const saveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !noteForm.title.trim()) return;
    const stamp = `${formatVnDateShort(toIsoDate(new Date()))} ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    const tagsArr = noteForm.tags.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10);
    const existing = noteForm.editId ? notes.find((n) => n.id === noteForm.editId) : undefined;
    actions.saveNote(
      {
        id: noteForm.editId || `n_${Date.now()}`,
        topicId: topic.id,
        title: noteForm.title.trim(),
        content: noteForm.content.trim(),
        tags: tagsArr,
        pinned: existing?.pinned ?? false,
        images: noteForm.images.slice(0, 3),
        updatedAt: stamp,
      },
      !noteForm.editId
    );
    setNoteForm({ open: false, editId: null, title: '', content: '', tags: '', images: [] });
  };

  if (topic) {
    const list = notes
      .filter((n) => n.topicId === topic.id && (!q.trim() || [n.title, n.content, n.tags.join(' ')].some((s) => s.toLowerCase().includes(q.toLowerCase()))))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setTopicId(null)} className="rounded-xl border border-gold/50 bg-ivory/85 p-2 text-wood-dark hover:bg-parchment"><ArrowLeft className="h-4 w-4" /></button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-mountain-dark">Chủ đề kiến thức</p>
            <h2 className="truncate font-serif text-3xl font-bold text-wood-dark">{topic.title}</h2>
          </div>
          <button
            onClick={() => setNoteForm({ open: true, editId: null, title: '', content: '', tags: '', images: [] })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark"
          >
            <Plus className="h-4 w-4" /> Ghi chú mới
          </button>
        </div>

        {noteForm.open && (
          <form onSubmit={saveNote} className="card-paper space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-wood-dark">{noteForm.editId ? 'Chỉnh sửa ghi chú' : 'Thêm ghi chú mới'}</h3>
              <button type="button" onClick={() => setNoteForm({ open: false, editId: null, title: '', content: '', tags: '', images: [] })} className="text-wood/60 hover:text-wood-dark"><X className="h-4 w-4" /></button>
            </div>
            <input className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none" placeholder="Tiêu đề ghi chú *" required maxLength={160} value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} />
            <textarea rows={4} maxLength={8000} className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none" placeholder="Nội dung chi tiết…" value={noteForm.content} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} />
            <div className="flex flex-wrap items-center gap-2">
              <input className="min-w-[180px] flex-1 rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm outline-none" placeholder="Tags (cách nhau bằng dấu phẩy)" value={noteForm.tags} onChange={(e) => setNoteForm({ ...noteForm, tags: e.target.value })} />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/80 px-3 py-1.5 text-xs font-semibold text-wood-dark">
                <ImagePlus className="h-4 w-4" /> Đính kèm ảnh ({noteForm.images.length}/3)
                <input type="file" multiple accept="image/*" className="hidden" onChange={addImageFiles} />
              </label>
            </div>
            {imgErr && <p className="text-xs text-cinnabar">{imgErr}</p>}
            {noteForm.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {noteForm.images.map((src, idx) => (
                  <div key={idx} className="relative">
                    <img src={src} alt="" className="h-20 w-28 rounded-lg border border-gold/50 object-cover" />
                    <button
                      type="button"
                      onClick={() => setNoteForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                      className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-cinnabar text-ivory shadow"
                      aria-label="Xóa ảnh"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNoteForm({ open: false, editId: null, title: '', content: '', tags: '', images: [] })} className="rounded-xl border border-gold/50 px-3 py-1.5 text-xs font-semibold">Hủy</button>
              <button type="submit" className="rounded-xl bg-mountain px-4 py-1.5 text-xs font-semibold text-ivory">{noteForm.editId ? 'Cập nhật' : 'Lưu ghi chú'}</button>
            </div>
          </form>
        )}

        <div className="card-paper p-3">
          <input className="w-full rounded-xl border border-gold/50 bg-ivory/90 px-3 py-1.5 text-sm outline-none" placeholder="Tìm theo tiêu đề, nội dung, tag…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {list.length === 0 ? (
          <div className="card-paper p-8 text-center text-sm text-wood/70">Chủ đề này chưa có ghi chú nào. Bấm “Ghi chú mới” để bắt đầu.</div>
        ) : (
          <div className="space-y-3">
            {list.map((n) => (
              <div key={n.id} className="card-paper space-y-2.5 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 font-serif text-xl font-bold text-wood-dark">
                      {n.pinned && <Pin className="h-4 w-4 fill-gold text-gold-dark" />} {n.title}
                    </h3>
                    <p className="text-[11px] text-wood/60">Cập nhật: {n.updatedAt}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => actions.toggleNotePin(n.id, !n.pinned)} className="rounded-lg p-1.5 text-xs font-semibold text-wood/70 hover:bg-parchment/70">
                      {n.pinned ? 'Bỏ ghim' : 'Ghim'}
                    </button>
                    <button
                      onClick={() => setNoteForm({ open: true, editId: n.id, title: n.title, content: n.content, tags: n.tags.join(', '), images: n.images })}
                      className="rounded-lg p-1.5 text-wood/60 hover:text-mountain-dark"
                      aria-label="Sửa ghi chú"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => actions.deleteNote(n.id)} className="rounded-lg p-1.5 text-wood/55 hover:text-cinnabar" aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                {n.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {n.tags.map((tg) => <span key={tg} className="rounded-full bg-jade/45 px-2.5 py-0.5 text-[11px] font-semibold text-wood-dark">#{tg}</span>)}
                  </div>
                )}
                <p className="whitespace-pre-line text-sm leading-relaxed text-wood/90">{n.content}</p>
                {n.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
                    {n.images.map((src, i) => (
                      <button key={i} type="button" onClick={() => setZoomImg(src)} className="group overflow-hidden rounded-xl border border-gold/45">
                        <img src={src} alt="" className="h-28 w-full object-cover transition duration-300 group-hover:scale-105" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {zoomImg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-wood-dark/75 p-4" onClick={() => setZoomImg(null)}>
            <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setZoomImg(null)} className="absolute -right-2 -top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-wood-dark shadow-lg" aria-label="Đóng ảnh">
                <X className="h-4 w-4" />
              </button>
              <img src={zoomImg} alt="Phóng to" className="max-h-[85vh] rounded-2xl border border-gold/60 object-contain shadow-2xl" />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Kho kiến thức</h2>
        <p className="text-sm text-wood/75">Tổ chức kiến thức 2 tầng: Chủ đề bên ngoài → Ghi chú kèm hình ảnh bên trong</p>
      </div>
      <form onSubmit={addTopic} className="card-paper grid gap-2 p-4 sm:grid-cols-12">
        <input maxLength={120} className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none sm:col-span-5" placeholder="Tên chủ đề mới (ví dụ: Sách hay, Tài chính)…" value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} />
        <input maxLength={300} className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none sm:col-span-5" placeholder="Mô tả ngắn (tùy chọn)…" value={newTopic.description} onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })} />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark sm:col-span-2">
          <Plus className="h-4 w-4" /> Tạo chủ đề
        </button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const cnt = notes.filter((n) => n.topicId === t.id).length;
          return (
            <div key={t.id} className="card-paper flex flex-col justify-between gap-3 p-5" style={{ borderTop: `4px solid ${t.color}` }}>
              <div className="flex items-start justify-between gap-2">
                <button onClick={() => setTopicId(t.id)} className="flex-1 text-left">
                  <p className="text-xs font-semibold text-mountain-dark">{cnt} ghi chú</p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-wood-dark">{t.title}</h3>
                  <p className="mt-1 text-sm text-wood/75">{t.description}</p>
                </button>
                <button onClick={() => actions.deleteTopic(t.id)} className="p-1 text-wood/40 hover:text-cinnabar" aria-label="Xóa chủ đề">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <button onClick={() => setTopicId(t.id)} className="text-left text-xs font-semibold text-mountain-dark hover:underline">Mở chủ đề →</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= FINANCE ================= */
export function FinanceView({
  txs,
  fixedCosts,
  actions,
}: {
  txs: PreviewTx[];
  fixedCosts: PreviewFixedCost[];
  actions: HubActions;
}) {
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const ym = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}`;
  const [form, setForm] = useState({
    kind: 'expense' as 'income' | 'expense',
    title: '',
    category: 'Ăn uống',
    amount: '',
    date: toIsoDate(now),
  });
  const [fcForm, setFcForm] = useState({ title: '', category: 'Nhà ở', amount: '', dayOfMonth: '5' });

  const monthTxs = useMemo(() => txs.filter((t) => t.date.startsWith(ym)), [txs, ym]);
  const income = monthTxs.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const txExpense = monthTxs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const fixedTotal = fixedCosts.filter((f) => f.active).reduce((s, f) => s + f.amount, 0);
  const totalExpense = txExpense + fixedTotal;
  const balance = income - totalExpense;

  const sixMonths = useMemo(() => {
    const arr: { ym: string; label: string; inc: number; exp: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(cursor.y, cursor.m - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const mList = txs.filter((t) => t.date.startsWith(key));
      arr.push({
        ym: key,
        label: `T${d.getMonth() + 1}`,
        inc: mList.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0),
        exp: mList.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0) + fixedTotal,
      });
    }
    return arr;
  }, [cursor, txs, fixedTotal]);

  const maxChart = Math.max(1000000, ...sixMonths.flatMap((x) => [x.inc, x.exp]));

  const byCat = useMemo(() => {
    const map = new Map<string, number>();
    monthTxs.filter((t) => t.kind === 'expense').forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    fixedCosts.filter((f) => f.active).forEach((f) => map.set(f.category, (map.get(f.category) || 0) + f.amount));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [monthTxs, fixedCosts]);

  const addTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(form.amount));
    if (!form.title.trim() || !amt) return;
    actions.createTx({
      id: `x_${Date.now()}`,
      date: form.date || toIsoDate(new Date()),
      kind: form.kind,
      category: form.category.trim() || 'Khác',
      title: form.title.trim(),
      amount: Math.max(0, amt),
    });
    setForm((p) => ({ ...p, title: '', amount: '' }));
  };

  const addFc = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(fcForm.amount));
    if (!fcForm.title.trim() || !amt) return;
    actions.createFixedCost({
      id: `fc_${Date.now()}`,
      title: fcForm.title.trim(),
      category: fcForm.category.trim() || 'Cố định',
      amount: Math.max(0, amt),
      dayOfMonth: Math.min(28, Math.max(1, Math.round(Number(fcForm.dayOfMonth) || 1))),
      active: true,
    });
    setFcForm({ title: '', category: 'Nhà ở', amount: '', dayOfMonth: '5' });
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-wood-dark">Tài chính cá nhân</h2>
          <p className="text-sm text-wood/75">Theo dõi thu chi, khoản cố định hằng tháng và xu hướng 6 tháng</p>
        </div>
        <div className="card-paper flex items-center gap-2 px-3 py-1.5">
          <button onClick={() => shiftMonth(-1)} className="rounded-lg p-1 hover:bg-parchment" aria-label="Tháng trước"><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-[110px] text-center font-serif text-base font-bold text-wood-dark">Tháng {cursor.m + 1}/{cursor.y}</span>
          <button onClick={() => shiftMonth(1)} className="rounded-lg p-1 hover:bg-parchment" aria-label="Tháng sau"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Thu nhập tháng {cursor.m + 1}</p><p className="mt-1 font-serif text-2xl font-bold text-mountain-dark">+{formatVnd(income)}</p></div>
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Chi tiêu phát sinh</p><p className="mt-1 font-serif text-2xl font-bold text-cinnabar">-{formatVnd(txExpense)}</p></div>
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Chi phí cố định</p><p className="mt-1 font-serif text-2xl font-bold text-wood-dark">-{formatVnd(fixedTotal)}</p></div>
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Số dư thực tháng {cursor.m + 1}</p><p className={`mt-1 font-serif text-2xl font-bold ${balance >= 0 ? 'text-wood-dark' : 'text-cinnabar'}`}>{formatVnd(balance)}</p></div>
      </div>

      <form onSubmit={addTx} className="card-paper grid gap-3 p-4 sm:grid-cols-5">
        <select className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as 'income' | 'expense' })}>
          <option value="expense">Chi tiêu</option><option value="income">Thu nhập</option>
        </select>
        <input maxLength={160} className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" placeholder="Nội dung *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input maxLength={60} className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" placeholder="Danh mục (Ăn uống, Lương…)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <input type="number" min={0} className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" placeholder="Số tiền (đ) *" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <div className="flex gap-2">
          <input type="date" className="min-w-0 flex-1 rounded-xl border border-gold/60 bg-ivory px-2 py-2 text-xs" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <button type="submit" className="rounded-xl bg-mountain px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">Ghi</button>
        </div>
      </form>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card-paper p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-wood-dark">Thu chi 6 tháng gần nhất</h3>
            <div className="flex gap-3 text-[11px] font-semibold">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-mountain" /> Thu</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-gold-dark" /> Chi (gồm cố định)</span>
            </div>
          </div>
          <div className="flex h-44 items-end gap-3 pt-4">
            {sixMonths.map((item) => (
              <div key={item.ym} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-32 w-full items-end justify-center gap-1">
                  <div className="w-3.5 rounded-t-md bg-mountain transition-all" style={{ height: `${Math.max(4, Math.round((item.inc / maxChart) * 100))}%` }} title={`Thu: ${formatVnd(item.inc)}`} />
                  <div className="w-3.5 rounded-t-md bg-gold-dark transition-all" style={{ height: `${Math.max(4, Math.round((item.exp / maxChart) * 100))}%` }} title={`Chi: ${formatVnd(item.exp)}`} />
                </div>
                <span className="text-xs font-semibold text-wood/75">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-paper p-5 lg:col-span-5">
          <h3 className="mb-3 font-serif text-lg font-bold text-wood-dark">Cơ cấu chi tiêu tháng {cursor.m + 1}</h3>
          {byCat.length === 0 ? (
            <p className="text-xs text-wood/65">Chưa có khoản chi nào trong tháng này.</p>
          ) : (
            <div className="space-y-2.5">
              {byCat.map(([cat, amt]) => {
                const pct = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-wood-dark">{cat}</span>
                      <span className="text-wood/75">{formatVnd(amt)} ({pct}%)</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-parchment">
                      <div className="h-full rounded-full bg-gold-dark" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card-paper p-5 lg:col-span-7">
          <h3 className="mb-2 font-serif text-lg font-bold text-wood-dark">Giao dịch tháng {cursor.m + 1}/{cursor.y}</h3>
          {monthTxs.length === 0 ? (
            <p className="py-4 text-center text-xs text-wood/65">Chưa có giao dịch trong tháng này.</p>
          ) : (
            <ul className="divide-y divide-gold/25">
              {monthTxs.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-wood-dark">{t.title}</p>
                    <p className="text-xs text-wood/65">{formatVnDateShort(t.date)} · {t.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-serif text-base font-bold ${t.kind === 'income' ? 'text-mountain-dark' : 'text-cinnabar'}`}>
                      {t.kind === 'income' ? '+' : '-'}{formatVnd(t.amount)}
                    </span>
                    <button onClick={() => actions.deleteTx(t.id)} className="p-1 text-wood/45 hover:text-cinnabar" aria-label="Xóa giao dịch">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-paper space-y-3 p-5 lg:col-span-5">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Chi phí cố định hằng tháng</h3>
          <form onSubmit={addFc} className="grid grid-cols-12 gap-2">
            <input maxLength={120} className="col-span-5 rounded-xl border border-gold/60 bg-ivory px-2.5 py-1.5 text-xs" placeholder="Khoản cố định" value={fcForm.title} onChange={(e) => setFcForm({ ...fcForm, title: e.target.value })} />
            <input type="number" min={0} className="col-span-4 rounded-xl border border-gold/60 bg-ivory px-2.5 py-1.5 text-xs" placeholder="Số tiền" value={fcForm.amount} onChange={(e) => setFcForm({ ...fcForm, amount: e.target.value })} />
            <button type="submit" className="col-span-3 rounded-xl bg-mountain px-2 py-1.5 text-xs font-semibold text-ivory">Thêm</button>
          </form>
          <ul className="divide-y divide-gold/25">
            {fixedCosts.map((fc) => (
              <li key={fc.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="accent-mountain" checked={fc.active} onChange={() => actions.toggleFixedCost(fc.id, !fc.active)} />
                  <span className={fc.active ? 'font-semibold text-wood-dark' : 'line-through text-wood/45'}>{fc.title} (ngày {fc.dayOfMonth})</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-wood-dark">{formatVnd(fc.amount)}</span>
                  <button onClick={() => actions.deleteFixedCost(fc.id)} className="text-wood/45 hover:text-cinnabar" aria-label="Xóa khoản cố định">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ================= CALENDAR & TASKS ================= */
export function CalendarView({ tasks, actions }: { tasks: PreviewTask[]; actions: HubActions }) {
  const today = new Date();
  const todayStr = toIsoDate(today);
  const [view, setView] = useState<'day' | 'week' | 'month'>('month');
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [newTask, setNewTask] = useState({ title: '', time: '09:00', priority: 'medium' as PreviewTask['priority'] });

  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const firstDow = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7;

  const weekDates = useMemo(() => {
    const base = new Date(`${selectedDate}T00:00:00`);
    const dow = (base.getDay() + 6) % 7;
    const monday = new Date(base);
    monday.setDate(base.getDate() - dow);
    return Array.from({ length: 7 }, (_, i) => addDaysIso(monday, i));
  }, [selectedDate]);

  const dayTasks = tasks.filter((t) => t.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    actions.createTask({
      id: `k_${Date.now()}`,
      title: newTask.title.trim(),
      date: selectedDate,
      time: /^\d{2}:\d{2}$/.test(newTask.time) ? newTask.time : '09:00',
      priority: newTask.priority,
      done: false,
    });
    setNewTask({ title: '', time: '09:00', priority: 'medium' });
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-wood-dark">Lịch & Công việc</h2>
          <p className="text-sm text-wood/75">Quản lý kế hoạch theo Ngày, Tuần hoặc Tháng</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="card-paper inline-flex p-1 text-xs font-semibold">
            {([['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']] as const).map(([v, label]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg px-3 py-1 transition ${view === v ? 'bg-mountain text-ivory' : 'text-wood hover:bg-parchment/60'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={() => { setSelectedDate(todayStr); setCursor({ y: today.getFullYear(), m: today.getMonth() }); }} className="card-paper px-3 py-1.5 text-xs font-semibold text-wood-dark hover:bg-parchment/60">
            Hôm nay
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-paper p-5 lg:col-span-7">
          {view === 'month' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <button onClick={() => shiftMonth(-1)} className="rounded-lg p-1.5 hover:bg-parchment" aria-label="Tháng trước"><ChevronLeft className="h-4 w-4" /></button>
                <h3 className="font-serif text-lg font-bold text-wood-dark">Tháng {cursor.m + 1} / {cursor.y}</h3>
                <button onClick={() => shiftMonth(1)} className="rounded-lg p-1.5 hover:bg-parchment" aria-label="Tháng sau"><ChevronRight className="h-4 w-4" /></button>
              </div>
              <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-wood/65">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: firstDow }).map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                  const ds = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  const dayCount = tasks.filter((t) => t.date === ds && !t.done).length;
                  const isToday = ds === todayStr;
                  return (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(ds)}
                      className={`flex min-h-[54px] flex-col items-start justify-between rounded-xl border p-1.5 text-xs transition ${
                        selectedDate === ds ? 'border-mountain bg-parchment font-bold ring-2 ring-mountain/50' : 'border-gold/40 bg-ivory/75 hover:bg-parchment/55'
                      }`}
                    >
                      <span className={isToday ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-mountain text-ivory' : ''}>{d}</span>
                      {dayCount > 0 && <span className="rounded-full bg-gold/35 px-1.5 text-[10px] font-semibold text-wood-dark">{dayCount}</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {view === 'week' && (
            <div className="space-y-2.5">
              <h3 className="font-serif text-lg font-bold text-wood-dark">Tuần quanh ngày {formatVnDateShort(selectedDate)}</h3>
              <div className="grid gap-2 sm:grid-cols-7">
                {weekDates.map((ds) => {
                  const cnt = tasks.filter((t) => t.date === ds).length;
                  const lbl = new Date(`${ds}T00:00:00`).toLocaleDateString('vi-VN', { weekday: 'short' });
                  return (
                    <button
                      key={ds}
                      onClick={() => setSelectedDate(ds)}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs ${selectedDate === ds ? 'border-mountain bg-parchment font-bold' : 'border-gold/40 bg-ivory/75'}`}
                    >
                      <span className="text-wood/70">{lbl}</span>
                      <span className="font-serif text-lg font-bold text-wood-dark">{ds.slice(8)}</span>
                      <span className="text-[10px] text-mountain-dark">{cnt} việc</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'day' && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <CalendarIcon className="h-8 w-8 text-mountain" />
              <p className="font-serif text-2xl font-bold text-wood-dark">Ngày {formatVnDateShort(selectedDate)}</p>
              <p className="text-xs text-wood/75">{dayTasks.filter((t) => !t.done).length} việc đang chờ · {dayTasks.filter((t) => t.done).length} đã xong</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => setSelectedDate(addDaysIso(new Date(`${selectedDate}T00:00:00`), -1))} className="rounded-xl border border-gold/50 px-3 py-1 text-xs font-semibold">← Hôm trước</button>
                <button onClick={() => setSelectedDate(addDaysIso(new Date(`${selectedDate}T00:00:00`), 1))} className="rounded-xl border border-gold/50 px-3 py-1 text-xs font-semibold">Hôm sau →</button>
              </div>
            </div>
          )}
        </div>

        <div className="card-paper space-y-3 p-5 lg:col-span-5">
          <h3 className="font-serif text-xl font-bold text-wood-dark">Công việc ngày {formatVnDateShort(selectedDate)}</h3>
          <form onSubmit={addTask} className="grid grid-cols-12 gap-2">
            <input maxLength={160} className="col-span-12 rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm outline-none sm:col-span-6" placeholder="Thêm công việc…" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
            <input type="time" className="col-span-6 rounded-xl border border-gold/60 bg-ivory px-2 py-1.5 text-xs outline-none sm:col-span-3" value={newTask.time} onChange={(e) => setNewTask({ ...newTask, time: e.target.value })} />
            <button type="submit" className="col-span-6 rounded-xl bg-mountain px-3 py-1.5 text-xs font-semibold text-ivory sm:col-span-3">Thêm</button>
          </form>
          {dayTasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gold/50 p-4 text-center text-xs text-wood/65">Ngày này chưa có nhiệm vụ.</p>
          ) : (
            <ul className="divide-y divide-gold/25">
              {dayTasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <button onClick={() => actions.toggleTask(t.id, !t.done)} className="flex items-center gap-2 text-left">
                    {t.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-mountain" /> : <Circle className="h-4 w-4 shrink-0 text-wood/50" />}
                    <div>
                      <span className={t.done ? 'line-through text-wood/50' : 'font-medium text-wood-dark'}>{t.title}</span>
                      <p className="text-[11px] text-wood/60">{t.time}</p>
                    </div>
                  </button>
                  <button onClick={() => actions.deleteTask(t.id)} className="text-wood/50 hover:text-cinnabar" aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= SETTINGS ================= */
export function SettingsView({
  state,
  userEmail,
  syncBusy,
  onSaveProfile,
  onSignInGoogle,
  onSignOutGoogle,
  onPushLocalToCloud,
  onRestoreBackup,
  onResetDefaults,
}: {
  state: HubState;
  userEmail: string | null;
  syncBusy: boolean;
  onSaveProfile: (displayName: string, motionOn: boolean) => void;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onPushLocalToCloud: () => Promise<void>;
  onRestoreBackup: (next: HubState) => Promise<void>;
  onResetDefaults: () => void;
}) {
  const [nameDraft, setNameDraft] = useState(state.displayName);
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `personal-hub-backup-${toIsoDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Đã tải xuống file sao lưu JSON.');
  };

  const importJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<HubState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.notes)) {
        setNotice('File sao lưu không đúng định dạng Personal Hub.');
        return;
      }
      await onRestoreBackup({
        displayName: typeof parsed.displayName === 'string' && parsed.displayName.trim() ? parsed.displayName : state.displayName,
        motionOn: typeof parsed.motionOn === 'boolean' ? parsed.motionOn : true,
        foods: Array.isArray(parsed.foods) ? parsed.foods : [],
        ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
        health: Array.isArray(parsed.health) ? parsed.health : [],
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        notes: parsed.notes,
        txs: Array.isArray(parsed.txs) ? parsed.txs : [],
        fixedCosts: Array.isArray(parsed.fixedCosts) ? parsed.fixedCosts : [],
        tasks: parsed.tasks,
      });
      setNotice('Đã khôi phục toàn bộ dữ liệu từ file sao lưu.');
    } catch {
      setNotice('Không đọc được file JSON. Vui lòng kiểm tra lại.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Cài đặt & Đồng bộ đám mây</h2>
        <p className="text-sm text-wood/75">Tài khoản Google, đồng bộ Firebase giữa các thiết bị và sao lưu JSON</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-paper space-y-3 p-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-wood-dark">
            <Cloud className="h-5 w-5 text-mountain" /> Đồng bộ đám mây (Firebase)
          </h3>
          {userEmail ? (
            <div className="space-y-3">
              <p className="text-sm text-wood/85">
                Đang đồng bộ trực tiếp với tài khoản <strong className="text-wood-dark">{userEmail}</strong>. Mọi thay đổi trên điện thoại hoặc máy tính đều tự động cập nhật.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={syncBusy}
                  onClick={async () => {
                    await onPushLocalToCloud();
                    setNotice('Đã đẩy dữ liệu từ trình duyệt lên đám mây.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/80 px-3.5 py-2 text-xs font-semibold text-wood-dark hover:bg-parchment disabled:opacity-50"
                >
                  <CloudUpload className="h-4 w-4" /> Đẩy dữ liệu cũ trên máy lên Đám mây
                </button>
                <button
                  onClick={onSignOutGoogle}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cinnabar/40 px-3.5 py-2 text-xs font-semibold text-cinnabar hover:bg-cinnabar/10"
                >
                  <LogOut className="h-4 w-4" /> Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-wood/80">
                Hiện tại dữ liệu đang lưu trên trình duyệt máy này. Đăng nhập Google để lưu vĩnh viễn trên đám mây và dùng chung mọi thiết bị.
              </p>
              <button
                onClick={onSignInGoogle}
                className="inline-flex items-center gap-2 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark"
              >
                <LogIn className="h-4 w-4" /> Đăng nhập Google để đồng bộ
              </button>
            </div>
          )}
        </div>

        <div className="card-paper space-y-3 p-5">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Hồ sơ & Hiệu ứng Sơn Thủy</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveProfile(nameDraft.trim() || 'bạn', state.motionOn);
              setNotice('Đã lưu tên hiển thị.');
            }}
            className="flex gap-2"
          >
            <input
              maxLength={80}
              className="flex-1 rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Tên hiển thị"
            />
            <button type="submit" className="rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">Lưu tên</button>
          </form>
          <label className="flex cursor-pointer items-center justify-between pt-1 text-sm font-medium">
            <span>Bật hiệu ứng mây trôi & chim bay</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-mountain"
              checked={state.motionOn}
              onChange={(e) => onSaveProfile(state.displayName, e.target.checked)}
            />
          </label>
        </div>

        <div className="card-paper space-y-3 p-5 lg:col-span-2">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Sao lưu & Khôi phục dữ liệu</h3>
          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">
              <Download className="h-4 w-4" /> Xuất file sao lưu (.json)
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/80 px-4 py-2 text-xs font-semibold text-wood-dark hover:bg-parchment">
              <Upload className="h-4 w-4" /> Khôi phục từ file (.json)
              <input type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
            </label>
            {!userEmail && (
              !confirmReset ? (
                <button onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-cinnabar/40 px-4 py-2 text-xs font-semibold text-cinnabar hover:bg-cinnabar/10">
                  <RotateCcw className="h-4 w-4" /> Đặt lại dữ liệu mẫu
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                      setNotice('Đã đặt lại dữ liệu mẫu ban đầu.');
                    }}
                    className="rounded-xl bg-cinnabar px-3 py-2 text-xs font-semibold text-ivory"
                  >
                    Xác nhận đặt lại
                  </button>
                  <button onClick={() => setConfirmReset(false)} className="rounded-xl border border-gold/50 px-3 py-2 text-xs font-semibold">Hủy</button>
                </div>
              )
            )}
          </div>
          {notice && <p className="text-xs font-semibold text-mountain-dark">{notice}</p>}
        </div>
      </div>
    </div>
  );
}
