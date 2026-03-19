"use client";

// Финансовый модуль: круговой индикатор суммы, справа — учет доходов и расходов.

import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/shared/ui/Card";
import { Tabs } from "@/shared/ui/Tabs";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import type { FinanceRecord, FinanceType } from "@/entities/finance/model/types";
import { readJson, readString, writeJson, writeString } from "@/shared/lib/storage";

const TYPE_TABS = [
  { value: "expense", label: "Расход" },
  { value: "income", label: "Доход" },
];

// Получаем текущий месяц в формате YYYY-MM
const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const FINANCE_STORAGE_KEY = "studyflow_finance_records";
const FINANCE_PLANNED_KEY = "studyflow_finance_planned";

export const FinancePanel: React.FC = () => {
  const [month, setMonth] = useState(currentMonth);
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<FinanceType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState("");

  // Планируемый месячный бюджет (ожидаемые расходы)
  const [plannedExpenses, setPlannedExpenses] = useState("0");

  // Читаем операции и плановые расходы из localStorage при первом рендере
  useEffect(() => {
    setLoading(true);
    setError(null);
    const recRes = readJson<unknown>(FINANCE_STORAGE_KEY);
    if (!recRes.ok) {
      console.error(recRes.error);
      setError(
        "Не удалось прочитать сохранённые операции. Новые операции всё равно можно добавлять.",
      );
      setRecords([]);
      setLoading(false);
      return;
    }
    if (Array.isArray(recRes.value)) setRecords(recRes.value as FinanceRecord[]);

    const plannedRes = readString(FINANCE_PLANNED_KEY);
    if (plannedRes.ok && plannedRes.value) setPlannedExpenses(plannedRes.value);

    setLoading(false);
  }, []);

  // Вспомогательная функция для сохранения операций
  const persistRecords = (updater: (prev: FinanceRecord[]) => FinanceRecord[]) => {
    setRecords((prev) => {
      const next = updater(prev);
      const res = writeJson(FINANCE_STORAGE_KEY, next);
      if (!res.ok) {
        console.error(res.error);
        setError(
          "Не удалось сохранить операции в память браузера. Проверьте настройки хранения данных.",
        );
      }
      return next;
    });
  };

  // Сохраняем планируемые расходы
  useEffect(() => {
    const res = writeString(FINANCE_PLANNED_KEY, plannedExpenses);
    if (!res.ok) console.error(res.error);
  }, [plannedExpenses]);

  // Операции за выбранный месяц
  const visibleRecords = useMemo(
    () =>
      records.filter((r) => {
        const d = new Date(r.date);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        return ym === month;
      }),
    [records, month],
  );

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const r of visibleRecords) {
      if (r.type === "income") income += r.amount;
      else expense += r.amount;
    }
    const planned = Number(plannedExpenses) || 0;
    const balance = income - expense;
    const freeAfterPlanned = income - Math.max(expense, planned);
    return { income, expense, balance, planned, freeAfterPlanned };
  }, [visibleRecords, plannedExpenses]);

  const handleCreateRecord = () => {
    if (!title.trim() || !amount.trim()) return;
    const numericAmount = Number(amount.replace(",", "."));
    if (Number.isNaN(numericAmount) || numericAmount <= 0) return;
    const newRecord: FinanceRecord = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      title,
      amount: numericAmount,
      type,
      date,
      category: category || null,
    };

    persistRecords((prev) => [...prev, newRecord]);
    setTitle("");
    setAmount("");
    setCategory("");
  };

  const deleteRecord = (id: string) => {
    persistRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Для круга: определяем "ёмкость" — либо плановые расходы, либо суммарный доход
  const capacity = summary.planned || summary.income || Math.abs(summary.balance) || 1;
  const filled =
    summary.balance <= 0
      ? 0
      : Math.min(1, summary.balance / capacity);

  const circleBackground =
    filled > 0
      ? `conic-gradient(#16a34a 0deg ${filled * 360}deg, #e5e7eb ${filled * 360}deg 360deg)`
      : "none";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card title="Финансовый обзор">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
            gap: 16,
            alignItems: "center",
          }}
        >
          {/* Круг с суммой в центре */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                width: 180,
                height: 180,
                borderRadius: "50%",
                border: "2px solid #e5e7eb",
                backgroundImage: circleBackground,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: summary.balance >= 0 ? "#ffffff" : "#ffffff",
                  }}
                >
                  {summary.balance.toFixed(2)} ₽
                </div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  Текущая сумма
                </div>
              </div>
            </div>
          </div>

          {/* Справа — учет доходов и расходов */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Доход за месяц</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "#16a34a" }}>
                {summary.income.toFixed(2)} ₽
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Расходы за месяц</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "#dc2626" }}>
                {summary.expense.toFixed(2)} ₽
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Планируемые расходы</div>
              <div style={{ fontSize: 16, fontWeight: 500, color: "#4b5563" }}>
                {summary.planned.toFixed(2)} ₽
              </div>
            </div>
            <div style={{ marginTop: 4, fontSize: 13, color: "#374151" }}>
              Свободные деньги после учёта расходов:{" "}
              <span
                style={{
                  fontWeight: 600,
                  color: summary.freeAfterPlanned >= 0 ? "#16a34a" : "#dc2626",
                }}
              >
                {summary.freeAfterPlanned.toFixed(2)} ₽
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Input
            label="Ожидаемые расходы на месяц"
            placeholder="Например: 15000"
            value={plannedExpenses}
            onChange={(e) => setPlannedExpenses(e.target.value)}
          />
          <div style={{ fontSize: 13, color: "#6b7280", maxWidth: 320 }}>
            Круг заполняется по мере того, как ваши реальные остатки приближаются
            к запланированным значениям.
          </div>
        </div>
      </Card>

      <Card title="Добавить операцию">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 4 }}>
                Тип операции
              </div>
              <Tabs
                options={TYPE_TABS}
                value={type}
                onChange={(val) => setType(val as FinanceType)}
              />
            </div>
            <Input
              label="Название"
              placeholder="Например: проезд, стипендия, перекус"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              label="Категория (опционально)"
              placeholder="Еда, Учёба, Транспорт..."
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Input
              label="Сумма"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label="Дата"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <div>
              <Button
                onClick={handleCreateRecord}
                disabled={!title.trim() || !amount.trim()}
              >
                Сохранить
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Операции за выбранный месяц">
        <div style={{ marginBottom: 8 }}>
          <Input
            label="Месяц"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
        {error && (
          <p style={{ fontSize: 13, color: "#dc2626", marginBottom: 8 }}>{error}</p>
        )}
        {loading ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>Читаем сохранённые операции…</p>
        ) : visibleRecords.length === 0 ? (
          <p style={{ fontSize: 14, color: "#6b7280" }}>
            За выбранный месяц пока нет операций. Добавьте первую запись выше.
          </p>
        ) : (
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            {visibleRecords.map((r) => (
              <li
                key={r.id}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#f9fafb",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                  alignItems: "baseline",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>
                    {r.category || "Без категории"}
                  </div>
                </div>
                <div style={{ textAlign: "right", fontSize: 13 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: r.type === "income" ? "#16a34a" : "#dc2626",
                    }}
                  >
                    {r.type === "income" ? "+" : "-"}
                    {r.amount.toFixed(2)} ₽
                  </div>
                  <div style={{ color: "#6b7280" }}>
                    {new Date(r.date).toLocaleDateString("ru-RU", {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => deleteRecord(r.id)}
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
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};


