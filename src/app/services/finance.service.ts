import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { Transaction } from '../models/transaction.model';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private platformId = inject(PLATFORM_ID);

  // Khởi tạo Signal
  transactions = signal<Transaction[]>([]);

  constructor() {
    this.transactions.set(this.loadFromStorage());
  }

  private loadFromStorage(): Transaction[] {
    if (isPlatformBrowser(this.platformId)) {
      const data = localStorage.getItem('transactions');
      return data ? JSON.parse(data) : [];
    }
    return [];
  }

  addTransaction(t: Transaction) {
    // SỬA TẠI ĐÂY: Cập nhật signal và lưu vào máy
    this.transactions.update(prev => {
      const updated = [...prev, t];
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('transactions', JSON.stringify(updated));
      }
      return updated;
    });
  }

  deleteTransaction(id: string) {
    this.transactions.update(prev => {
      const updated = prev.filter(t => t.id !== id);
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('transactions', JSON.stringify(updated));
      }
      return updated;
    });
  }
}