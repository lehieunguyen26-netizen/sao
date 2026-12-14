import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Đã xảy ra lỗi không mong muốn.' };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    let displayMsg = 'Ứng dụng gặp sự cố kết nối hoặc phân quyền dữ liệu. Vui lòng tải lại trang.';
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
      if (parsed.error) {
        displayMsg = `Lỗi đồng bộ dữ liệu (${parsed.operationType || 'sync'} · ${parsed.path || 'firestore'}): ${parsed.error}`;
      }
    } catch {
      if (this.state.message) displayMsg = this.state.message;
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory p-6 text-wood">
        <div className="card-paper max-w-md space-y-3 p-6 text-center">
          <h2 className="font-serif text-2xl font-bold text-wood-dark">Đã xảy ra gián đoạn</h2>
          <p className="text-sm text-wood/80">{displayMsg}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-mountain px-4 py-2 text-xs font-semibold text-ivory hover:bg-mountain-dark"
          >
            Tải lại trang
          </button>
        </div>
      </div>
    );
  }
}
