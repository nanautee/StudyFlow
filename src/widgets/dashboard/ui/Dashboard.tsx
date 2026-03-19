// Виждет дашборда: верхний уровень приложения
// Здесь пользователь переключается между планировщиком дел и финансовым модулем

"use client";

// Дашборд верхнего уровня:
// - сверху бегущая строка с названием сервиса;
// - слева панель студента (профиль, часовой пояс, цвет выделения);
// - по центру: календарь с планами или финансы;
// - справа: две крупные вертикальные кнопки для переключения между разделами.

import React, { useEffect, useState } from "react";
import { Planner } from "@/features/planner/ui/Planner";
import { FinancePanel } from "@/features/finance/ui/FinancePanel";
import { StudentSidebar } from "@/widgets/student/ui/StudentSidebar";
import { Button } from "@/shared/ui/Button";
import { motion, AnimatePresence } from "framer-motion";
import { useSwipeable } from "react-swipeable";
import { readJson, writeJson } from "@/shared/lib/storage";

type RootTab = "plan" | "money";

export const Dashboard: React.FC = () => {
  // Какой основной раздел сейчас выбран
  const [activeRootTab, setActiveRootTab] = useState<RootTab>("plan");

  // Имя и возраст студента (локально в браузере)
  const [name, setName] = useState("Студент");
  const [age, setAge] = useState("");

  // Часовой пояс пользователя: по умолчанию берём из браузера
  const systemTimeZone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";
  const [timeZone, setTimeZone] = useState(systemTimeZone);

  // Текущие дата и время (обновляем каждую секунду)
  const [now, setNow] = useState<Date>(new Date());

  // Цвет подсветки дней с планами в календаре
  const [highlightColor, setHighlightColor] = useState("#111827");

  const PROFILE_STORAGE_KEY = "studyflow_profile";

  // Читаем сохранённый профиль из localStorage при первом рендере
  useEffect(() => {
    const res = readJson<{
      name?: string;
      age?: string;
      timeZone?: string;
      highlightColor?: string;
    }>(PROFILE_STORAGE_KEY);

    if (!res.ok || !res.value) return;

    const data = res.value;
    if (data.name) setName(data.name);
    if (typeof data.age === "string") setAge(data.age);
    if (data.timeZone) setTimeZone(data.timeZone);
    if (data.highlightColor) setHighlightColor(data.highlightColor);
  }, []);

  // Сохраняем профиль в localStorage при изменениях
  useEffect(() => {
    const payload = { name, age, timeZone, highlightColor };
    const res = writeJson(PROFILE_STORAGE_KEY, payload);
    if (!res.ok) console.error(res.error);
  }, [name, age, timeZone, highlightColor]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Обработчики свайпов для переключения разделов
  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => setActiveRootTab("money"),
    onSwipedRight: () => setActiveRootTab("plan"),
    trackTouch: true,
    trackMouse: false,
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Бегущая строка с названием сервиса */}
      <div className="ticker">
        <div className="ticker-inner">
          StudyFlow — ваш спокойный помощник по учёбе, планам и финансам •{" "}
          StudyFlow — не забывайте важные дела и оставайтесь в плюсе •{" "}
          StudyFlow — планируйте день, неделю и месяц заранее
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          padding: "24px 16px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1160,
            display: "flex",
            gap: 16,
          }}
        >
          {/* Левая панель студента */}
          <StudentSidebar
            name={name}
            age={age}
            timeZone={timeZone}
            highlightColor={highlightColor}
            now={now}
            onNameChange={setName}
            onAgeChange={setAge}
            onTimeZoneChange={setTimeZone}
            onHighlightColorChange={setHighlightColor}
          />

          {/* Центральная область: календарь или финансы */}
          <main
            {...swipeHandlers}
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              borderRadius: 16,
              boxShadow: "0 18px 45px rgba(15, 23, 42, 0.18)",
              overflow: "hidden",
              backgroundColor: "#f9fafb",
            }}
          >
            <AnimatePresence mode="wait">
              {activeRootTab === "plan" ? (
                <motion.div
                  key="plan"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                  style={{ height: "100%" }}
                >
                  <Planner
                    now={now}
                    timeZone={timeZone}
                    highlightColor={highlightColor}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="money"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  style={{ height: "100%" }}
                >
                  <FinancePanel />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Правая колонка с крупными вертикальными кнопками.
              Кнопки вытянуты по высоте и уже по ширине. */}
          <div
            style={{
              width: 120,
              minWidth: 100,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              height: "100%",
              maxHeight: "calc(100vh - 80px)", // учитываем высоту экрана с небольшим отступом
            }}
          >
            <Button
              variant={activeRootTab === "plan" ? "accent" : "secondary"}
              onClick={() => setActiveRootTab("plan")}
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                height: "100%",
                width: "100%",
              }}
            >
              Календарь
            </Button>
            <Button
              variant={activeRootTab === "money" ? "accent" : "secondary"}
              onClick={() => setActiveRootTab("money")}
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                height: "100%",
                width: "100%",
              }}
            >
              Финансы
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

