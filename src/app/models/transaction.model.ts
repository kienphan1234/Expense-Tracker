export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

export const CATEGORIES = ['Ăn uống', 'Di chuyển', 'Lương', 'Mua sắm', 'Giải trí', 'Khác'];