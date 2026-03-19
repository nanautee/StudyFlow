// Типы данных для задач (планировщик)

// Период планирования: день, неделя или месяц
export type TaskPeriod = "day" | "week" | "month";

// Статус задачи
export type TaskStatus = "pending" | "done";

// Модель задачи так, как она используется на фронтенде
export type Task = {
  id: string;
  title: string;
  description?: string | null;
  // Дата, к которой привязана задача (для дня / первой недели / первого дня месяца)
  date: string; // ISO-строка
  period: TaskPeriod;
  status: TaskStatus;
  // Время напоминания (опционально)
  reminderAt?: string | null; // ISO-строка
};


