import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Dices,
  Heart,
  ImagePlus,
  Lightbulb,
  MapPin,
  Pin,
  Plus,
  Star,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import type {
  PreviewFood,
  PreviewHealth,
  PreviewIdea,
  PreviewNote,
  PreviewTask,
  PreviewTopic,
  PreviewTx,
} from '../data/previewStore';

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')} đ`;

/* ================= FOOD MAP ================= */
export function FoodView({
  foods,
  setFoods,
}: {
  foods: PreviewFood[];
  setFoods: React.Dispatch<React.SetStateAction<PreviewFood[]>>;
}) {
  const [q, setQ] = useState('');
  const [meal, setMeal] = useState<string>('all');
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<PreviewFood | null>(null);
  const [form, setForm] = useState({ name: '', address: '', cuisine: '', price: '', meal: 'lunch' as PreviewFood['meal'], notes: '' });

  const filtered = foods.filter(
    (f) =>
      (meal === 'all' || f.meal === meal) &&
      (!q.trim() || [f.name, f.address, f.cuisine].some((s) => s.toLowerCase().includes(q.toLowerCase())))
  );

  const mealLabel: Record<PreviewFood['meal'], string> = { morning: 'Buổi sáng', lunch: 'Buổi trưa', evening: 'Buổi tối', late_night: 'Khuya' };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setFoods((p) => [
      { id: `f-${Date.now()}`, name: form.name.trim(), address: form.address.trim() || 'Đang cập nhật', cuisine: form.cuisine.trim() || 'Món ngon', price: form.price.trim() || '50.000 đ', rating: 5, favorite: false, meal: form.meal, notes: form.notes.trim() },
      ...p,
    ]);
    setForm({ name: '', address: '', cuisine: '', price: '', meal: 'lunch', notes: '' });
    setAdding(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-wood-dark">Bản đồ ẩm thực</h2>
          <p className="text-sm text-wood/75">Lưu các quán ăn yêu thích và địa điểm muốn khám phá</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => foods.length && setPicked(foods[Math.floor(Math.random() * foods.length)])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/85 px-3.5 py-2 text-xs font-semibold text-wood-dark hover:bg-parchment"
          >
            <Dices className="h-4 w-4" /> Hôm nay ăn gì?
          </button>
          <button
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark"
          >
            <Plus className="h-4 w-4" /> Thêm quán
          </button>
        </div>
      </div>

      {picked && (
        <div className="card-paper flex items-center justify-between gap-3 border-gold p-4">
          <div>
            <p className="text-xs font-semibold text-mountain-dark">Gợi ý hôm nay</p>
            <p className="font-serif text-xl font-bold text-wood-dark">{picked.name} · {picked.cuisine}</p>
            <p className="text-xs text-wood/75">{picked.address}</p>
          </div>
          <button onClick={() => setPicked(null)} className="text-xs font-semibold text-wood/70 hover:underline">Đóng</button>
        </div>
      )}

      {adding && (
        <form onSubmit={submit} className="card-paper grid gap-3 p-4 sm:grid-cols-2">
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Tên quán *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Địa chỉ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className="rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Loại món ăn" value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} />
          <div className="flex gap-2">
            <select className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value as PreviewFood['meal'] })}>
              <option value="morning">Buổi sáng</option><option value="lunch">Buổi trưa</option><option value="evening">Buổi tối</option><option value="late_night">Khuya</option>
            </select>
            <input className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Giá tham khảo" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setAdding(false)} className="rounded-xl border border-gold/50 px-3 py-1.5 text-xs font-semibold">Hủy</button>
            <button type="submit" className="rounded-xl bg-mountain px-4 py-1.5 text-xs font-semibold text-ivory">Lưu địa điểm</button>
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
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((f) => (
          <div key={f.id} className="card-paper flex flex-col justify-between gap-3 p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-jade/45 px-2.5 py-0.5 text-[11px] font-semibold text-wood-dark">{mealLabel[f.meal]}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setFoods((p) => p.map((x) => (x.id === f.id ? { ...x, favorite: !x.favorite } : x)))} className="p-1" aria-label="Yêu thích">
                    <Heart className={`h-4 w-4 ${f.favorite ? 'fill-cinnabar text-cinnabar' : 'text-wood/50'}`} />
                  </button>
                  <button onClick={() => setFoods((p) => p.filter((x) => x.id !== f.id))} className="p-1 text-wood/50 hover:text-cinnabar" aria-label="Xóa">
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
              <p className="mt-2 flex items-center gap-1.5 text-xs text-wood/80"><MapPin className="h-3.5 w-3.5 text-mountain" /> {f.address}</p>
              <p className="mt-1 text-xs text-wood/75">Giá: {f.price}</p>
              {f.notes && <p className="mt-2 rounded-lg bg-parchment/55 p-2 text-xs text-wood/85">{f.notes}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= IDEA VAULT ================= */
export function IdeasView({
  ideas,
  setIdeas,
}: {
  ideas: PreviewIdea[];
  setIdeas: React.Dispatch<React.SetStateAction<PreviewIdea[]>>;
}) {
  const [quick, setQuick] = useState('');
  const [filter, setFilter] = useState<'all' | PreviewIdea['status']>('all');

  const addQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quick.trim()) return;
    setIdeas((p) => [
      { id: `i-${Date.now()}`, title: quick.trim(), content: 'Ghi nhanh ý tưởng mới.', category: 'Chung', priority: 'medium', status: 'new', date: '14/12/2026' },
      ...p,
    ]);
    setQuick('');
  };

  const statusLabel: Record<PreviewIdea['status'], string> = { new: 'Mới', in_progress: 'Đang thực hiện', completed: 'Hoàn thành' };
  const prioLabel: Record<PreviewIdea['priority'], string> = { high: 'Cao', medium: 'Vừa', low: 'Thấp' };
  const list = ideas.filter((i) => filter === 'all' || i.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Kho ý tưởng</h2>
        <p className="text-sm text-wood/75">Ghi nhanh mọi suy nghĩ bất chợt và theo dõi tiến độ hiện thực hóa</p>
      </div>
      <form onSubmit={addQuick} className="card-paper flex flex-col gap-2 p-4 sm:flex-row">
        <input className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Ghi nhanh một ý tưởng mới…" value={quick} onChange={(e) => setQuick(e.target.value)} />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">
          <Plus className="h-4 w-4" /> Thêm ý tưởng
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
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
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${i.priority === 'high' ? 'bg-cinnabar/15 text-cinnabar' : 'bg-gold/25 text-wood-dark'}`}>Ưu tiên {prioLabel[i.priority]}</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-wood-dark">{i.title}</h3>
              <p className="mt-1 text-xs text-wood/80">{i.content}</p>
            </div>
            <div className="flex items-center justify-between border-t border-gold/25 pt-2 text-[11px] text-wood/65">
              <span>{i.date}</span>
              <select
                className="rounded-lg border border-gold/50 bg-ivory px-2 py-0.5 text-[11px] font-semibold text-wood-dark outline-none"
                value={i.status}
                onChange={(e) => setIdeas((p) => p.map((x) => (x.id === i.id ? { ...x, status: e.target.value as PreviewIdea['status'] } : x)))}
              >
                <option value="new">Mới</option><option value="in_progress">Đang thực hiện</option><option value="completed">Hoàn thành</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= HEALTH ================= */
export function HealthView({
  logs,
  setLogs,
}: {
  logs: PreviewHealth[];
  setLogs: React.Dispatch<React.SetStateAction<PreviewHealth[]>>;
}) {
  const [form, setForm] = useState({ pushups: '40', steps: '7500', sleep: '7.5', weight: '65.5', workout: '30', notes: '' });
  const latest = logs[0];

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setLogs((p) => [
      { id: `h-${Date.now()}`, date: '2026-12-14', pushups: Number(form.pushups) || 0, steps: Number(form.steps) || 0, sleep: Number(form.sleep) || 0, weight: Number(form.weight) || 0, workout: Number(form.workout) || 0, notes: form.notes.trim() || 'Đã ghi nhật ký hôm nay.' },
      ...p.filter((x) => x.date !== '2026-12-14'),
    ]);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Sức khỏe & Rèn luyện</h2>
        <p className="text-sm text-wood/75">Theo dõi vận động, giấc ngủ và cân nặng mỗi ngày</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Chống đẩy', `${latest?.pushups || 0} cái`, 'Mục tiêu 50'],
          ['Bước chân', `${(latest?.steps || 0).toLocaleString('vi-VN')}`, 'Mục tiêu 8.000'],
          ['Giấc ngủ', `${latest?.sleep || 0} giờ`, 'Mục tiêu 7.5 giờ'],
          ['Cân nặng', `${latest?.weight || 0} kg`, `${latest?.workout || 0} phút tập`],
        ].map(([k, v, sub]) => (
          <div key={k} className="card-paper p-4">
            <p className="text-xs text-wood/70">{k}</p>
            <p className="mt-1 font-serif text-2xl font-bold text-wood-dark">{v}</p>
            <p className="mt-0.5 text-[11px] text-mountain-dark">{sub}</p>
          </div>
        ))}
      </div>
      <form onSubmit={save} className="card-paper grid gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
        <label className="text-xs font-semibold">Chống đẩy<input type="number" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.pushups} onChange={(e) => setForm({ ...form, pushups: e.target.value })} /></label>
        <label className="text-xs font-semibold">Bước chân<input type="number" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} /></label>
        <label className="text-xs font-semibold">Giờ ngủ<input type="number" step="0.5" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.sleep} onChange={(e) => setForm({ ...form, sleep: e.target.value })} /></label>
        <label className="text-xs font-semibold">Cân nặng (kg)<input type="number" step="0.1" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></label>
        <label className="text-xs font-semibold">Tập (phút)<input type="number" className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm" value={form.workout} onChange={(e) => setForm({ ...form, workout: e.target.value })} /></label>
        <div className="flex items-end"><button type="submit" className="w-full rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">Lưu hôm nay</button></div>
      </form>
      <div className="card-paper p-5">
        <h3 className="font-serif text-lg font-bold text-wood-dark">Lịch sử gần đây</h3>
        <ul className="mt-2 divide-y divide-gold/25">
          {logs.map((l) => (
            <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
              <span className="font-semibold text-wood-dark">{l.date} · {l.pushups} chống đẩy · {l.steps.toLocaleString('vi-VN')} bước · ngủ {l.sleep}h</span>
              <span className="text-xs text-wood/70">{l.notes}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================= KNOWLEDGE BASE ================= */
export function KnowledgeView({
  topics,
  setTopics,
  notes,
  setNotes,
}: {
  topics: PreviewTopic[];
  setTopics: React.Dispatch<React.SetStateAction<PreviewTopic[]>>;
  notes: PreviewNote[];
  setNotes: React.Dispatch<React.SetStateAction<PreviewNote[]>>;
}) {
  const [topicId, setTopicId] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [noteForm, setNoteForm] = useState({ open: false, title: '', content: '', tags: '', images: [] as string[] });
  const topic = topics.find((t) => t.id === topicId) || null;

  const addTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    setTopics((p) => [...p, { id: `t-${Date.now()}`, title: newTopic.trim(), description: 'Chủ đề kiến thức mới.', color: '#829A91' }]);
    setNewTopic('');
  };

  const addImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => setNoteForm((prev) => ({ ...prev, images: [...prev.images, String(reader.result)] }));
      reader.readAsDataURL(f);
    });
  };

  const saveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !noteForm.title.trim()) return;
    setNotes((p) => [
      {
        id: `n-${Date.now()}`,
        topicId: topic.id,
        title: noteForm.title.trim(),
        content: noteForm.content.trim(),
        tags: noteForm.tags.split(',').map((s) => s.trim()).filter(Boolean),
        pinned: false,
        images: noteForm.images,
        updatedAt: 'Vừa xong',
      },
      ...p,
    ]);
    setNoteForm({ open: false, title: '', content: '', tags: '', images: [] });
  };

  if (topic) {
    const list = notes.filter((n) => n.topicId === topic.id && (!q.trim() || [n.title, n.content, n.tags.join(' ')].some((s) => s.toLowerCase().includes(q.toLowerCase()))));
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => setTopicId(null)} className="rounded-xl border border-gold/50 bg-ivory/85 p-2 text-wood-dark hover:bg-parchment"><ArrowLeft className="h-4 w-4" /></button>
          <div className="flex-1">
            <p className="text-xs font-semibold text-mountain-dark">Chủ đề kiến thức</p>
            <h2 className="font-serif text-3xl font-bold text-wood-dark">{topic.title}</h2>
          </div>
          <button onClick={() => setNoteForm((f) => ({ ...f, open: !f.open }))} className="inline-flex items-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">
            <Plus className="h-4 w-4" /> Ghi chú mới
          </button>
        </div>

        {noteForm.open && (
          <form onSubmit={saveNote} className="card-paper space-y-3 p-4">
            <input className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none" placeholder="Tiêu đề ghi chú *" required value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} />
            <textarea rows={4} className="w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none" placeholder="Nội dung chi tiết…" value={noteForm.content} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} />
            <div className="flex flex-wrap items-center gap-2">
              <input className="flex-1 rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm outline-none" placeholder="Tags (cách nhau bằng dấu phẩy)" value={noteForm.tags} onChange={(e) => setNoteForm({ ...noteForm, tags: e.target.value })} />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold/60 bg-parchment/80 px-3 py-1.5 text-xs font-semibold text-wood-dark">
                <ImagePlus className="h-4 w-4" /> Đính kèm ảnh
                <input type="file" multiple accept="image/*" className="hidden" onChange={addImageFile} />
              </label>
            </div>
            {noteForm.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {noteForm.images.map((src, idx) => (
                  <img key={idx} src={src} alt="" className="h-20 w-28 rounded-lg border border-gold/50 object-cover" />
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNoteForm({ open: false, title: '', content: '', tags: '', images: [] })} className="rounded-xl border border-gold/50 px-3 py-1.5 text-xs font-semibold">Hủy</button>
              <button type="submit" className="rounded-xl bg-mountain px-4 py-1.5 text-xs font-semibold text-ivory">Lưu ghi chú</button>
            </div>
          </form>
        )}

        <div className="card-paper p-3">
          <input className="w-full rounded-xl border border-gold/50 bg-ivory/90 px-3 py-1.5 text-sm outline-none" placeholder="Tìm theo tiêu đề, nội dung, tag…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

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
                <div className="flex gap-1">
                  <button onClick={() => setNotes((p) => p.map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned } : x)))} className="rounded-lg p-1.5 text-xs font-semibold text-wood/70 hover:bg-parchment/70">
                    {n.pinned ? 'Bỏ ghim' : 'Ghim'}
                  </button>
                  <button onClick={() => setNotes((p) => p.filter((x) => x.id !== n.id))} className="rounded-lg p-1.5 text-wood/55 hover:text-cinnabar" aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {n.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {n.tags.map((tg) => <span key={tg} className="rounded-full bg-jade/45 px-2.5 py-0.5 text-[11px] font-semibold text-wood-dark">#{tg}</span>)}
                </div>
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed text-wood/90">{n.content}</p>
              {n.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
                  {n.images.map((src, i) => <img key={i} src={src} alt="" className="h-28 w-full rounded-xl border border-gold/45 object-cover" />)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Kho kiến thức</h2>
        <p className="text-sm text-wood/75">Tổ chức kiến thức 2 tầng: Chủ đề bên ngoài → Ghi chú kèm hình ảnh bên trong</p>
      </div>
      <form onSubmit={addTopic} className="card-paper flex flex-col gap-2 p-4 sm:flex-row">
        <input className="flex-1 rounded-xl border border-gold/60 bg-ivory/90 px-3 py-2 text-sm outline-none" placeholder="Tên chủ đề mới (ví dụ: Sách hay, Prompt AI)…" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">
          <Plus className="h-4 w-4" /> Tạo chủ đề
        </button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const cnt = notes.filter((n) => n.topicId === t.id).length;
          return (
            <button key={t.id} onClick={() => setTopicId(t.id)} className="card-paper flex flex-col justify-between gap-3 p-5 text-left" style={{ borderTop: `4px solid ${t.color}` }}>
              <div>
                <p className="text-xs font-semibold text-mountain-dark">{cnt} ghi chú</p>
                <h3 className="mt-1 font-serif text-xl font-bold text-wood-dark">{t.title}</h3>
                <p className="mt-1 text-sm text-wood/75">{t.description}</p>
              </div>
              <span className="text-xs font-semibold text-mountain-dark">Mở chủ đề →</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ================= FINANCE ================= */
export function FinanceView({
  txs,
  setTxs,
}: {
  txs: PreviewTx[];
  setTxs: React.Dispatch<React.SetStateAction<PreviewTx[]>>;
}) {
  const [form, setForm] = useState({ kind: 'expense' as 'income' | 'expense', title: '', category: 'Ăn uống', amount: '' });
  const income = txs.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const addTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(form.amount));
    if (!form.title.trim() || !amt) return;
    setTxs((p) => [{ id: `x-${Date.now()}`, date: '2026-12-14', kind: form.kind, category: form.category, title: form.title.trim(), amount: amt }, ...p]);
    setForm({ ...form, title: '', amount: '' });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Tài chính cá nhân</h2>
        <p className="text-sm text-wood/75">Theo dõi thu nhập, chi tiêu, lịch tháng và tổng số dư</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Thu nhập tháng 12</p><p className="mt-1 font-serif text-2xl font-bold text-mountain-dark">+{formatVnd(income)}</p></div>
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Chi tiêu tháng 12</p><p className="mt-1 font-serif text-2xl font-bold text-cinnabar">-{formatVnd(expense)}</p></div>
        <div className="card-paper p-4"><p className="text-xs text-wood/70">Số dư hiện tại</p><p className="mt-1 font-serif text-2xl font-bold text-wood-dark">{formatVnd(balance)}</p></div>
      </div>
      <form onSubmit={addTx} className="card-paper grid gap-3 p-4 sm:grid-cols-4">
        <select className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as 'income' | 'expense' })}>
          <option value="expense">Chi tiêu</option><option value="income">Thu nhập</option>
        </select>
        <input className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" placeholder="Nội dung *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="number" className="rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm" placeholder="Số tiền (đ) *" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <button type="submit" className="rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark">+ Ghi giao dịch</button>
      </form>
      <div className="card-paper p-5">
        <h3 className="mb-2 font-serif text-lg font-bold text-wood-dark">Giao dịch tháng 12/2026</h3>
        <ul className="divide-y divide-gold/25">
          {txs.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <p className="font-semibold text-wood-dark">{t.title}</p>
                <p className="text-xs text-wood/65">{t.date} · {t.category}</p>
              </div>
              <span className={`font-serif text-base font-bold ${t.kind === 'income' ? 'text-mountain-dark' : 'text-cinnabar'}`}>
                {t.kind === 'income' ? '+' : '-'}{formatVnd(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================= CALENDAR & TASKS ================= */
export function CalendarView({
  tasks,
  setTasks,
}: {
  tasks: PreviewTask[];
  setTasks: React.Dispatch<React.SetStateAction<PreviewTask[]>>;
}) {
  const [selectedDay, setSelectedDay] = useState(14);
  const [newTitle, setNewTitle] = useState('');
  const selectedStr = `2026-12-${String(selectedDay).padStart(2, '0')}`;
  const dayTasks = tasks.filter((t) => t.date === selectedStr);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setTasks((p) => [...p, { id: `k-${Date.now()}`, title: newTitle.trim(), date: selectedStr, time: '09:00', priority: 'medium', done: false }]);
    setNewTitle('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Lịch & Công việc</h2>
        <p className="text-sm text-wood/75">Tháng 12 / 2026 · Chọn ngày để xem và thêm nhiệm vụ</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-paper p-5 lg:col-span-7">
          <div className="mb-3 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-wood/65">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            <div />
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
              const ds = `2026-12-${String(d).padStart(2, '0')}`;
              const hasTask = tasks.some((t) => t.date === ds);
              return (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`flex min-h-[54px] flex-col items-start justify-between rounded-xl border p-1.5 text-xs transition ${
                    selectedDay === d ? 'border-mountain bg-parchment font-bold ring-2 ring-mountain/50' : 'border-gold/40 bg-ivory/75 hover:bg-parchment/55'
                  }`}
                >
                  <span className={d === 14 ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-mountain text-ivory' : ''}>{d}</span>
                  {hasTask && <span className="h-1.5 w-1.5 rounded-full bg-gold-dark" />}
                </button>
              );
            })}
          </div>
        </div>
        <div className="card-paper space-y-3 p-5 lg:col-span-5">
          <h3 className="font-serif text-xl font-bold text-wood-dark">Công việc ngày {selectedDay}/12/2026</h3>
          <form onSubmit={addTask} className="flex gap-2">
            <input className="flex-1 rounded-xl border border-gold/60 bg-ivory px-3 py-1.5 text-sm outline-none" placeholder="Thêm công việc…" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            <button type="submit" className="rounded-xl bg-mountain px-3 py-1.5 text-xs font-semibold text-ivory">Thêm</button>
          </form>
          {dayTasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gold/50 p-4 text-center text-xs text-wood/65">Ngày này chưa có nhiệm vụ.</p>
          ) : (
            <ul className="divide-y divide-gold/25">
              {dayTasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <button onClick={() => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="flex items-center gap-2 text-left">
                    {t.done ? <CheckCircle2 className="h-4 w-4 text-mountain" /> : <Circle className="h-4 w-4 text-wood/50" />}
                    <span className={t.done ? 'line-through text-wood/50' : 'font-medium text-wood-dark'}>{t.title}</span>
                  </button>
                  <button onClick={() => setTasks((p) => p.filter((x) => x.id !== t.id))} className="text-wood/50 hover:text-cinnabar" aria-label="Xóa"><Trash2 className="h-4 w-4" /></button>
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
  displayName,
  setDisplayName,
  motionOn,
  setMotionOn,
}: {
  displayName: string;
  setDisplayName: (v: string) => void;
  motionOn: boolean;
  setMotionOn: (v: boolean) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-bold text-wood-dark">Cài đặt</h2>
        <p className="text-sm text-wood/75">Hồ sơ cá nhân, giao diện Sơn Thủy và sao lưu dữ liệu</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-paper space-y-3 p-5">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Hồ sơ cá nhân</h3>
          <label className="block text-xs font-semibold">
            Tên hiển thị
            <input className="mt-1 w-full rounded-xl border border-gold/60 bg-ivory px-3 py-2 text-sm outline-none" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>
        </div>
        <div className="card-paper space-y-3 p-5">
          <h3 className="font-serif text-lg font-bold text-wood-dark">Hiệu ứng Sơn Thủy</h3>
          <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
            <span>Bật hiệu ứng mây trôi & chim bay</span>
            <input type="checkbox" className="h-4 w-4 accent-mountain" checked={motionOn} onChange={(e) => setMotionOn(e.target.checked)} />
          </label>
        </div>
      </div>
    </div>
  );
}
