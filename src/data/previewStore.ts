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

export interface PreviewTask {
  id: string;
  title: string;
  date: string;
  time: string;
  priority: 'low' | 'medium' | 'high';
  done: boolean;
}

export const INITIAL_FOODS: PreviewFood[] = [
  { id: 'f1', name: 'Bún Chả Phố Cổ', address: 'Hàng Mành, Hoàn Kiếm', meal: 'lunch', cuisine: 'Bún / Món Việt', price: '45.000 – 65.000 đ', rating: 5, favorite: true, notes: 'Chả nướng thơm, nước chấm vừa miệng.' },
  { id: 'f2', name: 'Trà Quán Tĩnh Tâm', address: '18 Yên Phụ, Tây Hồ', meal: 'evening', cuisine: 'Trà đạo & Bánh', price: '55.000 – 90.000 đ', rating: 5, favorite: true, notes: 'Không gian yên tĩnh, thích hợp đọc sách.' },
  { id: 'f3', name: 'Phở Thìn Bờ Hồ', address: '61 Đinh Tiên Hoàng', meal: 'morning', cuisine: 'Phở', price: '50.000 đ', rating: 4, favorite: false, notes: 'Nước dùng thanh, phục vụ nhanh.' },
];

export const INITIAL_IDEAS: PreviewIdea[] = [
  { id: 'i1', title: 'Xây dựng thói quen đọc sách 20 phút trước khi ngủ', content: 'Đặt sách ngay cạnh đèn ngủ và tắt điện thoại trước 22h30.', category: 'Phát triển bản thân', priority: 'high', status: 'in_progress', date: '14/12/2026' },
  { id: 'i2', title: 'Tổng hợp bộ câu lệnh AI cho công việc hằng ngày', content: 'Chia theo nhóm: viết lách, tóm tắt tài liệu, lập kế hoạch.', category: 'Công việc', priority: 'medium', status: 'new', date: '13/12/2026' },
  { id: 'i3', title: 'Kế hoạch tiết kiệm quỹ dự phòng 6 tháng', content: 'Trích tự động 15% thu nhập đầu tháng.', category: 'Tài chính', priority: 'high', status: 'completed', date: '10/12/2026' },
];

export const INITIAL_HEALTH: PreviewHealth[] = [
  { id: 'h1', date: '2026-12-14', pushups: 40, steps: 7200, sleep: 7.5, weight: 65.5, workout: 30, notes: 'Chạy bộ nhẹ buổi sáng, tinh thần sảng khoái.' },
  { id: 'h2', date: '2026-12-13', pushups: 45, steps: 8600, sleep: 7, weight: 65.7, workout: 35, notes: 'Tập thân trên và giãn cơ.' },
  { id: 'h3', date: '2026-12-12', pushups: 30, steps: 6400, sleep: 8, weight: 65.8, workout: 25, notes: 'Đi bộ sau bữa tối.' },
];

export const INITIAL_TOPICS: PreviewTopic[] = [
  { id: 't1', title: 'Tư duy & Phát triển bản thân', description: 'Những nguyên tắc sống, ghi chép đọc sách và bài học thực tế.', color: '#829A91' },
  { id: 't2', title: 'Công nghệ & Hiệu suất', description: 'Quy trình làm việc, công cụ và mẹo tối ưu thời gian.', color: '#C6A66B' },
];

export const INITIAL_NOTES: PreviewNote[] = [
  {
    id: 'n1',
    topicId: 't1',
    title: 'Nguyên tắc 1% tốt hơn mỗi ngày',
    content: 'Thay đổi lớn không đến từ một quyết định đột phá, mà từ sự tích lũy đều đặn mỗi ngày. Chỉ cần hôm nay tốt hơn hôm qua 1%, sau một năm sự khác biệt sẽ rất lớn.',
    tags: ['thói quen', 'kỷ luật'],
    pinned: true,
    images: ['/journey-hero.jpg'],
    updatedAt: '14/12/2026 09:30',
  },
  {
    id: 'n2',
    topicId: 't2',
    title: 'Checklist tập trung sâu 90 phút',
    content: '1. Xác định rõ 1 đầu việc duy nhất.\n2. Tắt thông báo điện thoại.\n3. Uống một cốc nước ấm trước khi bắt đầu.',
    tags: ['deep-work', 'năng suất'],
    pinned: false,
    images: [],
    updatedAt: '12/12/2026 20:15',
  },
];

export const INITIAL_TXS: PreviewTx[] = [
  { id: 'x1', date: '2026-12-14', kind: 'expense', category: 'Ăn uống', title: 'Bữa trưa & trà thảo mộc', amount: 85000 },
  { id: 'x2', date: '2026-12-10', kind: 'income', category: 'Lương', title: 'Thu nhập tháng 12', amount: 18500000 },
  { id: 'x3', date: '2026-12-05', kind: 'expense', category: 'Nhà ở', title: 'Tiền phòng & điện nước', amount: 4200000 },
  { id: 'x4', date: '2026-12-03', kind: 'expense', category: 'Học tập', title: 'Mua sách mới', amount: 320000 },
];

export const INITIAL_TASKS: PreviewTask[] = [
  { id: 'k1', title: 'Hoàn thành bài tập', date: '2026-12-14', time: '09:00', priority: 'high', done: false },
  { id: 'k2', title: 'Tập thể dục 30 phút', date: '2026-12-14', time: '17:30', priority: 'medium', done: false },
  { id: 'k3', title: 'Đọc sách 20 trang', date: '2026-12-14', time: '21:30', priority: 'low', done: false },
  { id: 'k4', title: 'Tổng kết chi tiêu tuần', date: '2026-12-16', time: '20:00', priority: 'medium', done: false },
];
