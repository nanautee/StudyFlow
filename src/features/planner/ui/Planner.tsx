"use client";

// Виждет планировщика: крупный календарь + список задач.
// Сегодняшняя дата подсвечена красным, дни с планами выделяются пользовательским цветом.
// В прошлом можно только просматривать, добавление новых задач недоступно.

import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/shared/ui/Card";
import { Tabs } from "@/shared/ui/Tabs";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import type { Task, TaskPeriod } from "@/entities/task/model/types";
import { useSwipeable } from "react-swipeable";
import { readJson, writeJson } from "@/shared/lib/storage";

const PERIOD_TABS = [
  { value: "day", label: "День" },
  { value: "week", label: "Неделя" },
  { value: "month", label: "Месяц" },
];

type PlannerProps = {
  now: Date;
  timeZone: string;
  highlightColor: string;
};

// Вспомогательная функция для получения начала дня в локальном часовом поясе
const getTodayISO = () => new Date().toISOString().slice(0, 10);

const TASKS_STORAGE_KEY = "studyflow_tasks";

export const Planner: React.FC<PlannerProps> = ({
  now,
  timeZone,
  highlightColor,
}) => {
  const [period, setPeriod] = useState<TaskPeriod>("day");
  const [date, setDate] = useState<string>(() => getTodayISO());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Поля формы создания задачи
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reminderTime, setReminderTime] = useState(""); // HH:MM

  const todayIso = getTodayISO();
  const isPastDate = date < todayIso;

  // Читаем задачи из localStorage при первом рендере
  useEffect(() => {
    setLoading(true);
    setError(null);

    const res = readJson<unknown>(TASKS_STORAGE_KEY);
    if (!res.ok) {
      console.error(res.error);
      setError(
        "Не удалось прочитать сохранённые задачи. Новые задачи всё равно можно создавать.",
      );
      setTasks([]);
      setLoading(false);
      return;
    }

    const value = res.value;
    if (!value) {
      setTasks([]);
      setLoading(false);
      return;
    }

    if (!Array.isArray(value)) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setTasks(value as Task[]);
    setLoading(false);
  }, []);

  // Вспомогательная функция для изменения задач + сохранения в localStorage
  const persistTasks = (updater: (prev: Task[]) => Task[]) => {
    setTasks((prev) => {
      const next = updater(prev);
      const res = writeJson(TASKS_STORAGE_KEY, next);
      if (!res.ok) {
        console.error(res.error);
        setError(
          "Не удалось сохранить задачи в память браузера. Попробуйте освободить место или включить хранение данных.",
        );
      }
      return next;
    });
  };

  // Карта дней, в которые есть задачи (для подсветки в календаре)
  const taskDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      const d = new Date(t.date);
      const iso = d.toISOString().slice(0, 10);
      set.add(iso);
    }
    return set;
  }, [tasks]);

  // Расчёт данных для календаря текущего месяца
  const currentDate = new Date(date);
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startWeekDay = (monthStart.getDay() + 6) % 7; // 0 = понедельник
  const daysInMonth = monthEnd.getDate();

  const daysArray: (number | null)[] = [];
  for (let i = 0; i < startWeekDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  // Список задач, подходящих под выбранный период и дату
  const visibleTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.period === period &&
          // t.date — ISO-строка, сравниваем только YYYY-MM-DD
          t.date.slice(0, 10) === date,
      ),
    [tasks, period, date],
  );

  // Создание новой задачи (только для сегодняшнего дня и будущего)
  const handleCreateTask = () => {
    if (!title.trim() || isPastDate) return;

    const reminderAt =
      reminderTime && date
        ? new Date(`${date}T${reminderTime}:00`).toISOString()
        : null;

    const newTask: Task = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      title,
      description: description || null,
      date,
      period,
      status: "pending",
      reminderAt,
    };

    persistTasks((prev) => [...prev, newTask]);
    setTitle("");
    setDescription("");
    setReminderTime("");
  };

  const toggleTaskStatus = (task: Task) => {
    const nextStatus = task.status === "done" ? "pending" : "done";
    persistTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)),
    );
  };

  const deleteTask = (taskId: string) => {
    persistTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const goToPrevMonth = () => {
    const d = new Date(date);
    d.setMonth(d.getMonth() - 1);
    setDate(d.toISOString().slice(0, 10));
  };

  const goToNextMonth = () => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    setDate(d.toISOString().slice(0, 10));
  };

  const goToToday = () => {
    setDate(getTodayISO());
  };

  const currentHeaderDate = now.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone,
  });

  const currentTimeStr = now.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone,
  });

  const swipeHandlers = useSwipeable({
    onSwipedLeft: goToNextMonth,
    onSwipedRight: goToPrevMonth,
    trackTouch: true,
    trackMouse: false,
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        {/* Шапка над календарём: стрелки, текущая дата и точное время */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Button variant="secondary" onClick={goToPrevMonth}>
              ←
            </Button>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>
                {currentHeaderDate}
              </div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>{currentTimeStr}</div>
            </div>
            <Button variant="secondary" onClick={goToNextMonth}>
              →
            </Button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Button variant="secondary" onClick={goToToday}>
              Сегодня
            </Button>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                fontSize: 14,
              }}
            />
          </div>
        </div>

        {/* Переключатель периода */}
        <div style={{ marginBottom: 12 }}>
          <Tabs
            options={PERIOD_TABS}
            value={period}
            onChange={(val) => setPeriod(val as TaskPeriod)}
          />
        </div>

        {/* Большой календарь месяца.
            Высота и ширина адаптируются под размер окна. */}
        <div
          {...swipeHandlers}
          style={{
            maxWidth: "100%",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: 4,
              marginBottom: 4,
              fontSize: 12,
              color: "#6b7280",
              textAlign: "center",
            }}
          >
            <div>Пн</div>
            <div>Вт</div>
            <div>Ср</div>
            <div>Чт</div>
            <div>Пт</div>
            <div>Сб</div>
            <div>Вс</div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: 4,
            }}
          >
            {daysArray.map((day, idx) => {
              if (day === null) {
                return <div key={idx} />;
              }
              const cellDate = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                day,
              );
              const iso = cellDate.toISOString().slice(0, 10);
              const isToday = iso === todayIso;
              const hasTasks = taskDatesSet.has(iso);
              const isPast = iso < todayIso;

              let borderColor = "#e5e7eb";
              let backgroundColor = "#ffffff";
              let textColor = isPast ? "#9ca3af" : "#111827";

              if (hasTasks) {
                borderColor = highlightColor || "#111827";
              }

              if (iso === date) {
                backgroundColor = "#f3f4f6";
              }

              if (isToday) {
                // сегодняшняя дата полностью закрашена красным, цифры белые
                borderColor = "#b91c1c";
                backgroundColor = "#dc2626";
                textColor = "#ffffff";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDate(iso)}
                  style={{
                    // Ячейки календаря подстраиваются по размеру:
                    // на больших экранах ближе к квадрату, на маленьких — компактнее.
                    aspectRatio: "1 / 1",
                    minHeight: 48,
                    padding: 4,
                    borderRadius: 8,
                    border: `2px solid ${borderColor}`,
                    backgroundColor,
                    cursor: "pointer",
                    color: textColor,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: isToday ? 700 : 500 }}>
                    {day}
                  </div>
                  {hasTasks && (
                    <div
                      style={{
                        marginTop: 4,
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        backgroundColor: highlightColor || "#111827",
                        marginLeft: "auto",
                        marginRight: "auto",
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card title="Задачи на выбранный день / период">
        {/* Форма добавления задач: только для сегодняшней и будущих дат */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Input
              label="Название задачи"
              placeholder="Например: подготовиться к контрольной по математике"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 13, color: "#4b5563" }}>Описание (необязательно)</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Кратко распишите, что нужно сделать"
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  resize: "vertical",
                  minHeight: 60,
                }}
              />
            </label>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <Input
              label="Время напоминания (необязательно)"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />
            <p style={{ fontSize: 12, color: "#6b7280" }}>
              Для прошедших дней задачи не создаются — вы можете только смотреть
              историю и вспоминать день.
            </p>
            <div>
              <Button
                onClick={handleCreateTask}
                disabled={!title.trim() || isPastDate}
              >
                Добавить задачу
              </Button>
            </div>
          </div>
        </div>

        {error && (
          <p style={{ fontSize: 13, color: "#dc2626", marginBottom: 8 }}>{error}</p>
        )}
        {loading ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>Читаем сохранённые задачи…</p>
        ) : visibleTasks.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            Для выбранной даты задач пока нет. Добавьте первую задачу выше.
          </p>
        ) : (
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
              {visibleTasks.map((task) => {
              const reminderSoon =
                task.reminderAt &&
                new Date(task.reminderAt).getTime() - Date.now() < 2 * 60 * 60 * 1000; // менее 2 часов

              return (
                <li
                  key={task.id}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    backgroundColor: reminderSoon ? "#fef3c7" : "#f9fafb",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(task)}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 4,
                          border: "2px solid #9ca3af",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor:
                            task.status === "done" ? "#22c55e" : "transparent",
                          color: task.status === "done" ? "white" : "transparent",
                          cursor: "pointer",
                        }}
                      >
                        ✓
                      </button>
                      <div>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: 14,
                            textDecoration:
                              task.status === "done" ? "line-through" : "none",
                            color: task.status === "done" ? "#6b7280" : "#111827",
                          }}
                        >
                          {task.title}
                        </div>
                      {task.description && (
                        <div style={{ fontSize: 13, color: "#6b7280" }}>
                          {task.description}
                        </div>
                      )}
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "#6b7280", textAlign: "right" }}>
                      <div>
                        Дата:{" "}
                        {new Date(task.date).toLocaleDateString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </div>
                      {task.reminderAt && (
                        <div>
                          Напоминание:{" "}
                          {new Date(task.reminderAt).toLocaleTimeString("ru-RU", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      )}
                      <div style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#dc2626",
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
};

