// Простая вкладочная навигация (табы)
// Используется для переключения между режимами: День / Неделя / Месяц, а также между Планом и Финансами

import React from "react";

export type TabOption = {
  value: string;
  label: string;
};

type TabsProps = {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
};

export const Tabs: React.FC<TabsProps> = ({ options, value, onChange }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        padding: 4,
        borderRadius: 999,
        backgroundColor: "#e5e7eb",
        gap: 4,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              backgroundColor: active ? "#ffffff" : "transparent",
              color: active ? "#111827" : "#4b5563",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};


