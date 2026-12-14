export type Tab = 'home' | 'food' | 'ideas' | 'health' | 'knowledge' | 'finance' | 'calendar' | 'settings';

export interface PreviewFood {
  id: string;
  name: string;
  address: string;
  meal: 'morning' | 'lunch' | 'evening' | 'late_night';
  cuisine: string;
  price: string;
  rating: number;
  favorite: boolean;
  notes: string;
  imageUrl?: string;
  mapsUrl?: string;
}

export interface PreviewIdea {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'new' | 'in_progress' | 'completed';
  date: string;
}

export interface PreviewHealth {
  id: string;
  date: string;
  pushups: number;
  steps: number;
  sleep: number;
  weight: number;
  workout: number;
  notes: string;
}

export interface PreviewTopic {
  id: string;
  title: string;
  description: string;
  color: string;
}

export interface PreviewNote {
  id: string;
  topicId: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  images: string[];
  updatedAt: string;
}

export interface PreviewTx {
  id: string;
  date: string;
  kind: 'income' | 'expense';
  category: string;
  title: string;
  amount: number;
}

export interface PreviewFixedCost {
  id: string;
  title: string;
  category: string;
  amount: number;
  dayOfMonth: number;
  active: boolean;
}

export interface PreviewTask {
  id: string;
  title: string;
  date: string;
  time: string;
  priority: 'low' | 'medium' | 'high';
  done: boolean;
}

export interface HubState {
  displayName: string;
  motionOn: boolean;
  foods: PreviewFood[];
  ideas: PreviewIdea[];
  health: PreviewHealth[];
  topics: PreviewTopic[];
  notes: PreviewNote[];
  txs: PreviewTx[];
  fixedCosts: PreviewFixedCost[];
  tasks: PreviewTask[];
}

export const STORAGE_KEY = 'personal-hub:son-thuy:v1';

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(base: Date, delta: number): string {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + delta);
  return toIsoDate(copy);
}

export function formatVnDateShort(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function safeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export async function compressImageFile(file: File, maxDim = 720, quality = 0.65): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Ảnh quá lớn (tối đa 10 MB).');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.readAsDataURL(file);
  });

  const result = await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      let out = canvas.toDataURL('image/jpeg', quality);
      if (out.length > 240000) {
        out = canvas.toDataURL('image/jpeg', 0.45);
      }
      resolve(out);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

  if (result.length > 250000) {
    throw new Error('Ảnh sau khi nén vẫn vượt giới hạn lưu trữ (~180KB). Hãy chọn ảnh nhỏ hơn.');
  }
  return result;
}

export function createInitialHubState(now = new Date()): HubState {
  const today = toIsoDate(now);
  const ym = today.slice(0, 7);
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
  const prevYm = toIsoDate(prevMonthDate).slice(0, 7);

  return {
    displayName: 'bạn',
    motionOn: true,
    foods: [
      {
        id: 'f1',
        name: 'Bún Chả Phố Cổ',
        address: 'Hàng Mành, Hoàn Kiếm, Hà Nội',
        meal: 'lunch',
        cuisine: 'Bún / Món Việt',
        price: '45.000 – 65.000 đ',
        rating: 5,
        favorite: true,
        notes: 'Chả nướng thơm, nước chấm vừa miệng, nên đi trước 12h.',
      },
      {
        id: 'f2',
        name: 'Trà Quán Tĩnh Tâm',
        address: '18 Yên Phụ, Tây Hồ, Hà Nội',
        meal: 'evening',
        cuisine: 'Trà đạo & Bánh',
        price: '55.000 – 90.000 đ',
        rating: 5,
        favorite: true,
        notes: 'Không gian yên tĩnh, thích hợp đọc sách và suy ngẫm.',
      },
      {
        id: 'f3',
        name: 'Phở Thìn Bờ Hồ',
        address: '61 Đinh Tiên Hoàng, Hoàn Kiếm',
        meal: 'morning',
        cuisine: 'Phở truyền thống',
        price: '50.000 đ',
        rating: 4,
        favorite: false,
        notes: 'Nước dùng thanh, phục vụ nhanh.',
      },
    ],
    ideas: [
      {
        id: 'i1',
        title: 'Xây dựng thói quen đọc sách 20 phút trước khi ngủ',
        content: 'Đặt sách ngay cạnh đèn ngủ và tắt điện thoại trước 22h30.',
        category: 'Phát triển bản thân',
        priority: 'high',
        status: 'in_progress',
        date: formatVnDateShort(today),
      },
      {
        id: 'i2',
        title: 'Tổng hợp bộ ghi chú hiệu suất cho công việc hằng ngày',
        content: 'Chia theo nhóm: viết lách, tóm tắt tài liệu, lập kế hoạch tuần.',
        category: 'Công việc',
        priority: 'medium',
        status: 'new',
        date: formatVnDateShort(addDaysIso(now, -1)),
      },
      {
        id: 'i3',
        title: 'Kế hoạch tiết kiệm quỹ dự phòng 6 tháng',
        content: 'Trích tự động 15% thu nhập ngay khi nhận lương đầu tháng.',
        category: 'Tài chính',
        priority: 'high',
        status: 'completed',
        date: formatVnDateShort(addDaysIso(now, -4)),
      },
    ],
    health: [
      {
        id: 'h1',
        date: today,
        pushups: 40,
        steps: 7200,
        sleep: 7.5,
        weight: 65.5,
        workout: 30,
        notes: 'Chạy bộ nhẹ buổi sáng, tinh thần sảng khoái.',
      },
      {
        id: 'h2',
        date: addDaysIso(now, -1),
        pushups: 45,
        steps: 8600,
        sleep: 7,
        weight: 65.7,
        workout: 35,
        notes: 'Tập thân trên và giãn cơ.',
      },
      {
        id: 'h3',
        date: addDaysIso(now, -2),
        pushups: 30,
        steps: 6400,
        sleep: 8,
        weight: 65.8,
        workout: 25,
        notes: 'Đi bộ thư giãn sau bữa tối.',
      },
    ],
    topics: [
      {
        id: 't1',
        title: 'Tư duy & Phát triển bản thân',
        description: 'Những nguyên tắc sống, ghi chép đọc sách và bài học thực tế.',
        color: '#829A91',
      },
      {
        id: 't2',
        title: 'Công nghệ & Hiệu suất',
        description: 'Quy trình làm việc, công cụ và mẹo tối ưu thời gian.',
        color: '#C6A66B',
      },
    ],
    notes: [
      {
        id: 'n1',
        topicId: 't1',
        title: 'Nguyên tắc 1% tốt hơn mỗi ngày',
        content:
          'Thay đổi lớn không đến từ một quyết định đột phá, mà từ sự tích lũy đều đặn mỗi ngày. Chỉ cần hôm nay tốt hơn hôm qua 1%, sau một năm sự khác biệt sẽ rất lớn.',
        tags: ['thói quen', 'kỷ luật'],
        pinned: true,
        images: ['/journey-hero.jpg'],
        updatedAt: `${formatVnDateShort(today)} 09:30`,
      },
      {
        id: 'n2',
        topicId: 't2',
        title: 'Checklist tập trung sâu 90 phút',
        content:
          '1. Xác định rõ 1 đầu việc duy nhất.\n2. Tắt thông báo điện thoại.\n3. Uống một cốc nước ấm trước khi bắt đầu.',
        tags: ['deep-work', 'năng suất'],
        pinned: false,
        images: [],
        updatedAt: `${formatVnDateShort(addDaysIso(now, -2))} 20:15`,
      },
    ],
    txs: [
      { id: 'x1', date: today, kind: 'expense', category: 'Ăn uống', title: 'Bữa trưa & trà thảo mộc', amount: 85000 },
      { id: 'x2', date: `${ym}-05`, kind: 'income', category: 'Lương', title: 'Thu nhập chính trong tháng', amount: 18500000 },
      { id: 'x3', date: `${ym}-03`, kind: 'expense', category: 'Học tập', title: 'Mua sách & tài liệu', amount: 320000 },
      { id: 'x4', date: `${ym}-02`, kind: 'expense', category: 'Di chuyển', title: 'Xăng xe & gửi xe', amount: 240000 },
      { id: 'x5', date: `${prevYm}-10`, kind: 'income', category: 'Lương', title: 'Thu nhập tháng trước', amount: 17200000 },
      { id: 'x6', date: `${prevYm}-18`, kind: 'expense', category: 'Ăn uống', title: 'Ăn tối cùng gia đình', amount: 680000 },
    ],
    fixedCosts: [
      { id: 'fc1', title: 'Tiền nhà & dịch vụ', category: 'Nhà ở', amount: 4200000, dayOfMonth: 5, active: true },
      { id: 'fc2', title: 'Internet & điện thoại', category: 'Tiện ích', amount: 350000, dayOfMonth: 15, active: true },
    ],
    tasks: [
      { id: 'k1', title: 'Hoàn thành mục tiêu trọng tâm', date: today, time: '09:00', priority: 'high', done: false },
      { id: 'k2', title: 'Tập thể dục 30 phút', date: today, time: '17:30', priority: 'medium', done: false },
      { id: 'k3', title: 'Đọc sách 20 trang', date: today, time: '21:30', priority: 'low', done: false },
      { id: 'k4', title: 'Tổng kết chi tiêu tuần', date: addDaysIso(now, 2), time: '20:00', priority: 'medium', done: false },
    ],
  };
}

export function loadHubState(): HubState {
  const fallback = createInitialHubState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HubState>;
    return {
      displayName: typeof parsed.displayName === 'string' && parsed.displayName.trim() ? parsed.displayName : fallback.displayName,
      motionOn: typeof parsed.motionOn === 'boolean' ? parsed.motionOn : fallback.motionOn,
      foods: Array.isArray(parsed.foods) ? parsed.foods : fallback.foods,
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : fallback.ideas,
      health: Array.isArray(parsed.health) ? parsed.health : fallback.health,
      topics: Array.isArray(parsed.topics) ? parsed.topics : fallback.topics,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      txs: Array.isArray(parsed.txs) ? parsed.txs : fallback.txs,
      fixedCosts: Array.isArray(parsed.fixedCosts) ? parsed.fixedCosts : fallback.fixedCosts,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
    };
  } catch {
    return fallback;
  }
}

export function saveHubState(state: HubState): boolean {
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
