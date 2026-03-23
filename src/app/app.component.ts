import { Component, inject, computed, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FinanceService } from './services/finance.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { Transaction } from './models/transaction.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';

// --- IMPORT CHO BIỂU ĐỒ ---
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-root',
  standalone: true,
  // Nhớ thêm BaseChartDirective vào imports
  imports: [CommonModule, FormsModule, ReactiveFormsModule, BaseChartDirective, MatFormFieldModule,MatSelectModule, MatInputModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private fb = inject(FormBuilder);
  public financeService = inject(FinanceService);
  isBrowser: boolean;

  private readonly INCOME_CATS = ['Lương', 'Thưởng', 'Khác'];
  private readonly EXPENSE_CATS = ['Ăn uống', 'Di chuyển', 'Nhà cửa', 'Mua sắm', 'Giải trí', 'Sức khỏe', 'Khác'];

  constructor() {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);
  }

  public categories = this.EXPENSE_CATS;
  public today = new Date();

  // 1. FORM NHẬP LIỆU
  financeForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    amount: [null as number | null, [Validators.required, Validators.min(1000)]],
    type: ['expense' as 'income' | 'expense', Validators.required],
    category: ['Ăn uống', Validators.required]
  });

  private typeValue = toSignal(
    this.financeForm.get('type')!.valueChanges,
    { initialValue: 'expense' as 'income' | 'expense' }
  );

  // Danh sách hiển thị sẽ tự động "nhảy" theo Type
  public displayCategories = computed(() => {
    return this.typeValue() === 'income' ? this.INCOME_CATS : this.EXPENSE_CATS;
  });

  // 2. TÍNH TOÁN THỐNG KÊ (Dùng computed để tối ưu hiệu năng)
  totalIncome = computed(() =>
    this.financeService.transactions()
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  totalExpense = computed(() =>
    this.financeService.transactions()
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  // 3. CẤU HÌNH BIỂU ĐỒ (Tự động cập nhật khi data thay đổi)
  public chartType: ChartType = 'doughnut';

  public chartData = computed<ChartData<'doughnut'>>(() => {
    const transactions = this.financeService.transactions();

    // Tính tổng tiền cho mỗi danh mục (chỉ tính phần chi tiêu)
    const dataByCat = this.categories.map(cat => {
      return transactions
        .filter(t => t.category === cat && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    });

    return {
      labels: this.categories,
      datasets: [{
        data: dataByCat,
        backgroundColor: [
          '#3B82F6', // Blue
          '#10B981', // Green
          '#F59E0B', // Orange
          '#EF4444', // Red
          '#8B5CF6', // Purple
          '#64748B'  // Slate
        ],
        hoverOffset: 20,
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };
  });

  // 4. XỬ LÝ LƯU DỮ LIỆU
  onSubmit() {
    if (this.financeForm.valid) {
      const formValue = this.financeForm.value;

      const newTransaction: Transaction = {
        id: crypto.randomUUID(),
        title: formValue.title ?? '',
        amount: formValue.amount ?? 0,
        type: formValue.type ?? 'expense',
        category: formValue.category ?? 'Khác',
        date: new Date().toISOString()
      };

      this.financeService.addTransaction(newTransaction);

      // Reset form nhưng giữ lại type và category mặc định
      this.financeForm.reset({
        type: formValue.type,
        category: 'Ăn uống'
      });
    }
  }
}