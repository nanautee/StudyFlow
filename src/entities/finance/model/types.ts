// Типы данных для финансовых операций

// Тип операции: расход или пополнение
export type FinanceType = "expense" | "income";

export type FinanceRecord = {
  id: string;
  type: FinanceType;
  // Краткое название операции (например, "Проезд", "Стипендия")
  title: string;
  // Сумма операции
  amount: number;
  // Дата совершения операции
  date: string; // ISO-строка
  // Категория (опционально, например "Еда", "Учёба")
  category?: string | null;
};


