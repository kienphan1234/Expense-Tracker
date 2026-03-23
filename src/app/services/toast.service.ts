import { Injectable, signal } from '@angular/core';

export interface ToastData {
  message: string;
  type: 'success' | 'error';
  show: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  // Dùng Signal để quản lý trạng thái cho mượt
  toast = signal<ToastData>({ message: '', type: 'success', show: false });

  show(message: string, type: 'success' | 'error' = 'success') {
    this.toast.set({ message, type, show: true });

    // Tự động ẩn sau 3 giây
    setTimeout(() => {
      this.toast.update(t => ({ ...t, show: false }));
    }, 3000);
  }

  hide() {
    this.toast.update(t => ({ ...t, show: false }));
  }
}