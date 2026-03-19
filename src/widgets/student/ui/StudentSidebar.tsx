"use client";

// Левая панель с информацией о студенте:
// имя, возраст, часовой пояс, выбранный цвет выделения дней.

import React from "react";
import { Input } from "@/shared/ui/Input";

type StudentSidebarProps = {
  name: string;
  age: string;
  timeZone: string;
  highlightColor: string;
  now: Date;
  onNameChange: (value: string) => void;
  onAgeChange: (value: string) => void;
  onTimeZoneChange: (value: string) => void;
  onHighlightColorChange: (value: string) => void;
};

const COMMON_TIMEZONES = [
  "Europe/Moscow",
  "Europe/Berlin",
  "Asia/Almaty",
  "Asia/Tokyo",
  "America/New_York",
  "UTC",
];

export const StudentSidebar: React.FC<StudentSidebarProps> = ({
  name,
  age,
  timeZone,
  highlightColor,
  now,
  onNameChange,
  onAgeChange,
  onTimeZoneChange,
  onHighlightColorChange,
}) => {
  const initials =
    name
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "S";

  const currentDateStr = now.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  });

  const currentTimeStr = now.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone,
  });

  return (
    <aside
      style={{
        width: 260,
        minWidth: 220,
        backgroundColor: "#e5e7eb",
        borderRadius: 16,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: "#9ca3af",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: 600,
            fontSize: 18,
          }}
        >
          {initials}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{name || "Студент"}</div>
          {age && (
            <div style={{ fontSize: 12, color: "#4b5563" }}>{age} лет</div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Input
          label="Имя"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Ваше имя"
        />
        <Input
          label="Возраст"
          value={age}
          onChange={(e) => onAgeChange(e.target.value)}
          placeholder="Например: 16"
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontSize: 13, color: "#4b5563" }}>Часовой пояс</span>
        <select
          value={timeZone}
          onChange={(e) => onTimeZoneChange(e.target.value)}
          style={{
            padding: "6px 10px",
            borderRadius: 8,
            border: "1px solid #d1d5db",
            fontSize: 13,
          }}
        >
          {/* Текущий системный часовой пояс всегда доступен */}
          {!COMMON_TIMEZONES.includes(timeZone) && (
            <option value={timeZone}>{timeZone}</option>
          )}
          {COMMON_TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      <div style={{ fontSize: 12, color: "#374151" }}>
        Сегодня: <strong>{currentDateStr}</strong>
        <br />
        Текущее время: <strong>{currentTimeStr}</strong>
      </div>

      <div
        style={{
          marginTop: 8,
          paddingTop: 8,
          borderTop: "1px solid #d1d5db",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <span style={{ fontSize: 13, color: "#4b5563" }}>
          Цвет выделения дней с планами
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            type="color"
            value={highlightColor}
            onChange={(e) => onHighlightColorChange(e.target.value)}
            style={{ width: 32, height: 24, borderRadius: 4, border: "1px solid #9ca3af" }}
          />
          <span style={{ fontSize: 12, color: "#6b7280" }}>
            Используется в календаре для дней с задачами.
          </span>
        </div>
      </div>
    </aside>
  );
};


